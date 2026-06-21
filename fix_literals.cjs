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
    
    let updated = false;
    if (content.includes('\\n          <table')) {
        content = content.replace(/\\n          <table/g, '\n          <table');
        updated = true;
    }
    if (content.includes('</table>\\n        </div>')) {
        content = content.replace(/<\/table>\\n        <\/div>/g, '</table>\n        </div>');
        updated = true;
    }
    
    if (updated) {
        fs.writeFileSync(fullPath, content, 'utf-8');
        console.log(`Fixed literals in ${file}`);
    }
}
