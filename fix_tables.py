import os
import glob

# Files with tables
files = [
    "src/pages/portals/doctor/DoctorHistoryPage.tsx",
    "src/pages/portals/government/GovernmentPortalManagementPage.tsx",
    "src/pages/portals/government/GovernmentReportsPage.tsx",
    "src/pages/portals/government\GovernmentRequestsPage.tsx",
    "src/pages/portals/government/ManageHospitalsPage.tsx",
    "src/pages/portals/government/ViewDoctorsPage.tsx",
    "src/pages/portals/government/ViewPatientsPage.tsx",
    "src/pages/portals/hospital/HospitalPatientsPage.tsx",
    "src/pages/portals/patient/PatientRecordsPage.tsx",
    "src/pages/portals/patient/PatientRequestsPage.tsx"
]

for file in files:
    path = os.path.join(r"C:\Users\Mahes\.gemini\antigravity\scratch\santex", file.replace("/", "\\"))
    if not os.path.exists(path):
        continue
    with open(path, "r", encoding="utf-8") as f:
        content = f.read()

    # Find the table and wrap it
    if '<table className="w-full' in content and '<div className="overflow-x-auto' not in content:
        # Wrap table with div
        content = content.replace('<table className="w-full', '<div className="overflow-x-auto rounded-xl border border-slate-200">\n          <table className="w-full whitespace-nowrap')
        content = content.replace('</table>', '</table>\n        </div>')
        
        with open(path, "w", encoding="utf-8") as f:
            f.write(content)
        print(f"Updated {file}")
