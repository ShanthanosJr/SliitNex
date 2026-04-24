import { useSelector } from 'react-redux';
import { useMemo } from 'react';

// Use absolute URL to avoid any proxy/routing confusion as requested
const API_BASE = 'http://localhost:5001/api/synergy';

const authHeaders = (token) => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
});

const request = async (url, options = {}) => {
    try {
        console.log(`[Synergy API] Requesting: ${options.method || 'GET'} ${url}`);
        const res = await fetch(url, options);
        
        // Handle non-JSON responses gracefully (e.g. HTML error pages)
        const contentType = res.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
            const text = await res.text();
            console.error('Expected JSON but received:', text.substring(0, 200));
            throw new Error(`Server error: Received non-JSON response (Status ${res.status}). Please ensure backend is running on port 5001.`);
        }

        const data = await res.json();
        if (!res.ok || data.success === false) {
            throw new Error(data.message || `Request failed with status ${res.status}`);
        }
        return data;
    } catch (err) {
        console.error('Synergy API Request Error:', err);
        throw err;
    }
};

export const synergyAPI = {
    // ─── Projects ───
    getProjects: (params = {}, token) => {
        const qs = new URLSearchParams(params).toString();
        return request(`${API_BASE}/projects${qs ? '?' + qs : ''}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
    },
    getMyCreatedProjects: (token) => request(`${API_BASE}/projects/my-created`, { headers: { Authorization: `Bearer ${token}` } }),
    getMyJoinedProjects: (token) => request(`${API_BASE}/projects/my-joined`, { headers: { Authorization: `Bearer ${token}` } }),
    getProject: (id, token) => request(`${API_BASE}/projects/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
    createProject: (data, token) => request(`${API_BASE}/projects`, { method: 'POST', headers: authHeaders(token), body: JSON.stringify(data) }),
    updateProject: (id, data, token) => request(`${API_BASE}/projects/${id}`, { method: 'PUT', headers: authHeaders(token), body: JSON.stringify(data) }),
    deleteProject: (id, token) => request(`${API_BASE}/projects/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }),

    // ─── Project Applications ───
    applyToProject: (projectId, data, token) => request(`${API_BASE}/projects/${projectId}/apply`, { method: 'POST', headers: authHeaders(token), body: JSON.stringify(data) }),
    getProjectApplications: (projectId, token) => request(`${API_BASE}/projects/${projectId}/applications`, { headers: { Authorization: `Bearer ${token}` } }),
    getMyApplications: (token) => request(`${API_BASE}/applications/my`, { headers: { Authorization: `Bearer ${token}` } }),
    acceptApplication: (id, token) => request(`${API_BASE}/applications/${id}/accept`, { method: 'PATCH', headers: { Authorization: `Bearer ${token}` } }),
    rejectApplication: (id, token) => request(`${API_BASE}/applications/${id}/reject`, { method: 'PATCH', headers: { Authorization: `Bearer ${token}` } }),

    // ─── Bounties ───
    getBounties: (params = {}, token) => {
        const qs = new URLSearchParams(params).toString();
        return request(`${API_BASE}/bounties${qs ? '?' + qs : ''}`, { headers: { Authorization: `Bearer ${token}` } });
    },
    getMyCreatedBounties: (token) => request(`${API_BASE}/bounties/my-created`, { headers: { Authorization: `Bearer ${token}` } }),
    getMyAssignedBounties: (token) => request(`${API_BASE}/bounties/my-assigned`, { headers: { Authorization: `Bearer ${token}` } }),
    getBounty: (id, token) => request(`${API_BASE}/bounties/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
    createBounty: (data, token) => request(`${API_BASE}/bounties`, { method: 'POST', headers: authHeaders(token), body: JSON.stringify(data) }),
    applyToBounty: (id, data, token) => request(`${API_BASE}/bounties/${id}/apply`, { method: 'POST', headers: authHeaders(token), body: JSON.stringify(data) }),
    acceptBountyApplication: (id, token) => request(`${API_BASE}/bounties/applications/${id}/accept`, { method: 'PATCH', headers: { Authorization: `Bearer ${token}` } }),
    completeBounty: (id, token) => request(`${API_BASE}/bounties/${id}/complete`, { method: 'PATCH', headers: { Authorization: `Bearer ${token}` } }),
    deleteBounty: (id, token) => request(`${API_BASE}/bounties/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }),

    // ─── Contracts ───
    getContracts: (token) => request(`${API_BASE}/contracts`, { headers: { Authorization: `Bearer ${token}` } }),
    completeContract: (id, token) => request(`${API_BASE}/contracts/${id}/complete`, { method: 'PATCH', headers: { Authorization: `Bearer ${token}` } }),
    cancelContract: (id, token) => request(`${API_BASE}/contracts/${id}/cancel`, { method: 'PATCH', headers: { Authorization: `Bearer ${token}` } }),

    // ─── Collaborators ───
    getCollaborators: (params = {}, token) => {
        const qs = new URLSearchParams(params).toString();
        return request(`${API_BASE}/collaborators${qs ? '?' + qs : ''}`, { headers: { Authorization: `Bearer ${token}` } });
    },
    getMyCollaboratorProfile: (token) => request(`${API_BASE}/collaborators/me`, { headers: { Authorization: `Bearer ${token}` } }),
    upsertMyCollaboratorProfile: (data, token) => request(`${API_BASE}/collaborators/me`, { method: 'PUT', headers: authHeaders(token), body: JSON.stringify(data) }),
};

export const useSynergyAPI = () => {
    const { token } = useSelector((state) => state.auth);
    return useMemo(() => ({
        getProjects: (params) => synergyAPI.getProjects(params, token),
        getMyCreatedProjects: () => synergyAPI.getMyCreatedProjects(token),
        getMyJoinedProjects: () => synergyAPI.getMyJoinedProjects(token),
        getProject: (id) => synergyAPI.getProject(id, token),
        createProject: (data) => synergyAPI.createProject(data, token),
        updateProject: (id, data) => synergyAPI.updateProject(id, data, token),
        deleteProject: (id) => synergyAPI.deleteProject(id, token),

        applyToProject: (projectId, data) => synergyAPI.applyToProject(projectId, data, token),
        getProjectApplications: (projectId) => synergyAPI.getProjectApplications(projectId, token),
        getMyApplications: () => synergyAPI.getMyApplications(token),
        acceptApplication: (id) => synergyAPI.acceptApplication(id, token),
        rejectApplication: (id) => synergyAPI.rejectApplication(id, token),

        getBounties: (params) => synergyAPI.getBounties(params, token),
        getMyCreatedBounties: () => synergyAPI.getMyCreatedBounties(token),
        getMyAssignedBounties: () => synergyAPI.getMyAssignedBounties(token),
        getBounty: (id) => synergyAPI.getBounty(id, token),
        createBounty: (data) => synergyAPI.createBounty(data, token),
        applyToBounty: (id, data) => synergyAPI.applyToBounty(id, data, token),
        acceptBountyApplication: (id) => synergyAPI.acceptBountyApplication(id, token),
        completeBounty: (id) => synergyAPI.completeBounty(id, token),
        deleteBounty: (id) => synergyAPI.deleteBounty(id, token),

        getContracts: () => synergyAPI.getContracts(token),
        completeContract: (id) => synergyAPI.completeContract(id, token),
        cancelContract: (id) => synergyAPI.cancelContract(id, token),

        getCollaborators: (params) => synergyAPI.getCollaborators(params, token),
        getMyCollaboratorProfile: () => synergyAPI.getMyCollaboratorProfile(token),
        upsertMyCollaboratorProfile: (data) => synergyAPI.upsertMyCollaboratorProfile(data, token),
    }), [token]);
};
