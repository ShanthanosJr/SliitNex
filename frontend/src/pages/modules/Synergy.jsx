import React from 'react';
import { Routes, Route } from 'react-router-dom';

// Pages
import SynergyDashboard from './synergy/SynergyDashboard';
import ProjectDetails from './synergy/ProjectDetails';
import MyProjects from './synergy/MyProjects';
import BountiesList from './synergy/BountiesList';
import BountyDetails from './synergy/BountyDetails';
import FindCollaborators from './synergy/FindCollaborators';
import ContractsHistory from './synergy/ContractsHistory';
import BrowseProjects from './synergy/BrowseProjects';
import CreateProject from './synergy/CreateProject';
import CreateBounty from './synergy/CreateBounty';
import EditProject from './synergy/EditProject';

export default function Synergy() {
    return (
        <div className="synergy-module-container" style={{ minHeight: 'calc(100vh - 80px)' }}>
            <Routes>
                <Route index element={<SynergyDashboard />} />
                <Route path="projects" element={<BrowseProjects />} />
                <Route path="projects/:id" element={<ProjectDetails />} />
                <Route path="create-project" element={<CreateProject />} />
                <Route path="edit-project/:id" element={<EditProject />} />
                <Route path="my-projects" element={<MyProjects />} />
                <Route path="bounties" element={<BountiesList />} />
                <Route path="bounties/:id" element={<BountyDetails />} />
                <Route path="post-bounty" element={<CreateBounty />} />
                <Route path="find-collaborators" element={<FindCollaborators />} />
                <Route path="contracts-history" element={<ContractsHistory />} />
            </Routes>
        </div>
    );
}
