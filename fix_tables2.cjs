const fs = require('fs');
const path = require('path');

const files = [
    "src/pages/portals/doctor/DoctorHistoryPage.tsx",
    "src/pages/portals/government/GovernmentPortalManagementPage.tsx",
    "src/pages/portals/government/GovernmentReportsPage.tsx",
    "src/pages/portals/government/GovernmentRequestsPage.tsx",
    "src/pages/portals/government/ManageHospitalsPage.tsx",
    "src/pages/portals/government/ViewDoctorsPage.tsx",
    "src/pages/portals/government/ViewPatientsPage.tsx",
    "src/pages/portals/hospital/HospitalPatientsPage.tsx",
    "src/pages/portals/patient/PatientRecordsPage.tsx",
    "src/pages/portals/patient/PatientRequestsPage.tsx"
];

for (const file of files) {
    const fullPath = path.join("C:\\Users\\Mahes\\.gemini\\antigravity\\scratch\\santex", file);
    if (!fs.existsSync(fullPath)) continue;
    
    let content = fs.readFileSync(fullPath, 'utf-8');
    
    // Find <table and replace with wrapper if not already wrapped
    if (content.includes('<table') && !content.includes('<div className="overflow-x-auto')) {
        content = content.replace(/<table([^>]*)>/, '<div className="overflow-x-auto rounded-xl border border-slate-200">\\n          <table$1 className="w-full whitespace-nowrap text-left border-collapse">');
        content = content.replace('</table>', '</table>\\n        </div>');
        
        // Ensure we don't have duplicate classNames
        content = content.replace(/className="[^"]*" className="w-full whitespace-nowrap text-left border-collapse"/, 'className="w-full whitespace-nowrap text-left border-collapse"');
        
        fs.writeFileSync(fullPath, content, 'utf-8');
        console.log(`Updated ${file}`);
    }
}
