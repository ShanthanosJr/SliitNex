import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// Async Thunks
export const fetchStories = createAsyncThunk(
  'soulSyncFeed/fetchStories',
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/soulsync/stories', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.message);
      return data.grouped;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const createStory = createAsyncThunk(
  'soulSyncFeed/createStory',
  async (storyData, { rejectWithValue, dispatch }) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/soulsync/stories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(storyData)
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.message);
      dispatch(fetchStories());
      return data.story;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchPosts = createAsyncThunk(
  'soulSyncFeed/fetchPosts',
  async ({ page = 1, limit = 10 }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/soulsync/posts?page=${page}&limit=${limit}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.message);
      return data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const createPost = createAsyncThunk(
  'soulSyncFeed/createPost',
  async (postData, { rejectWithValue, dispatch }) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/soulsync/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(postData)
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.message);
      dispatch(fetchPosts({ page: 1 }));
      return data.post;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const toggleLike = createAsyncThunk(
  'soulSyncFeed/toggleLike',
  async (postId, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/soulsync/posts/${postId}/like`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.message);
      return { postId, ...data };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const addComment = createAsyncThunk(
  'soulSyncFeed/addComment',
  async ({ postId, text }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/soulsync/posts/${postId}/comment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ text })
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.message);
      return { postId, comment: data.comment };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const deletePost = createAsyncThunk(
    'soulSyncFeed/deletePost',
    async (postId, { rejectWithValue }) => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`/api/soulsync/posts/${postId}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (!data.success) throw new Error(data.message);
        return postId;
      } catch (err) {
        return rejectWithValue(err.message);
      }
    }
  );
export const deleteStory = createAsyncThunk(
  'soulSyncFeed/deleteStory',
  async (storyId, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/soulsync/stories/${storyId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.message);
      return storyId;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const soulSyncFeedSlice = createSlice({
  name: 'soulSyncFeed',
  initialState: {
    stories: [],
    posts: [],
    pagination: { total: 0, page: 1, pages: 1 },
    loadingStories: false,
    loadingPosts: false,
    status: 'idle',
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Stories
      .addCase(fetchStories.pending, (state) => { state.loadingStories = true; })
      .addCase(fetchStories.fulfilled, (state, action) => {
        state.loadingStories = false;
        state.stories = action.payload;
      })
      .addCase(fetchStories.rejected, (state, action) => {
        state.loadingStories = false;
        state.error = action.payload;
      })
      .addCase(deleteStory.fulfilled, (state, action) => {
        // Find and remove the story from its author's group
        state.stories = state.stories.map(group => ({
          ...group,
          stories: group.stories.filter(s => s._id !== action.payload)
        })).filter(group => group.stories.length > 0);
      })
      // Posts
      .addCase(fetchPosts.pending, (state) => { state.loadingPosts = true; })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        state.loadingPosts = false;
        if (action.payload.pagination.page === 1) {
            state.posts = action.payload.posts;
        } else {
            // Filter duplicates just in case
            const newPosts = action.payload.posts.filter(np => !state.posts.find(p => p._id === np._id));
            state.posts = [...state.posts, ...newPosts];
        }
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchPosts.rejected, (state, action) => {
        state.loadingPosts = false;
        state.error = action.payload;
      })
      // Likes (Optimistic)
      .addCase(toggleLike.fulfilled, (state, action) => {
        const post = state.posts.find(p => p._id === action.payload.postId);
        if (post) {
            // Note: Since backend returns if it is currently liked OR not, we use that if provided
            // or we could manage likes array locally. For now, we trust action.payload
        }
        // In a real app, you might want to refresh the post state or update isLiked/likeCount locally
        // Let's do a simple refresh for now or manage counts if possible
      })
      // Comments
      .addCase(addComment.fulfilled, (state, action) => {
        const post = state.posts.find(p => p._id === action.payload.postId);
        if (post) {
          post.comments.push(action.payload.comment);
        }
      })
      // Delete
      .addCase(deletePost.fulfilled, (state, action) => {
          state.posts = state.posts.filter(p => p._id !== action.payload);
      });
  }
});

export default soulSyncFeedSlice.reducer;
