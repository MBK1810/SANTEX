import { supabase } from '../lib/supabase';

// Mock data interfaces (kept for frontend type safety)
export interface Hospital {
  id: string;
  name: string;
  location: string;
  contact: string;
  status: 'approved' | 'pending';
  registeredAt: string;
  hospital_code?: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  hospital: string;
  status: 'active' | 'inactive';
  contact?: string;
  email?: string;
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  registeredAt: string;
}

export interface PatientActivity {
  id: string;
  patientName: string;
  activityType: 'Check-in' | 'Discharged' | 'Transferred' | 'Consultation';
  date: string;
  status: 'completed' | 'in-progress' | 'scheduled';
}

export interface HospitalRequest {
  id: string;
  type: 'Equipment' | 'Staffing' | 'Patient Transfer';
  description: string;
  date: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface PatientReport {
  id: string;
  title: string;
  type: string;
  date: string;
  isSensitive: boolean;
  hospital: string;
  filePath: string;
  patientId?: string;
  patientName?: string;
}

export interface PatientNotification {
  id: string;
  title: string;
  message: string;
  date: string;
  isRead: boolean;
}

export interface PatientRequest {
  id: string;
  type: 'Appointment' | 'Prescription Refill' | 'Medical Records';
  description: string;
  date: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface DoctorAccessRequest {
  id: string;
  reportId: string;
  patientId: string;
  doctorId: string;
  status: 'pending' | 'approved' | 'rejected';
  date: string;
}

export const dbService = {
  // Government Methods
  async getHospitals(): Promise<Hospital[]> {
    const { data, error } = await supabase.from('hospitals').select('*');
    if (error) { console.error('Error fetching hospitals', error); return []; }
    return (data || []).map(h => ({
      id: h.id, name: h.name, location: h.address || '', contact: h.contact_number || '', status: h.status as any, registeredAt: h.created_at, hospital_code: h.hospital_code
    }));
  },
  async approveHospital(id: string): Promise<boolean> {
    const { error } = await supabase.from('hospitals').update({ status: 'approved' }).eq('id', id);
    return !error;
  },
  async getHospitalByCode(code: string) {
    const { data, error } = await supabase.from('hospitals').select('*').eq('hospital_code', code).single();
    if (error) return null;
    return data;
  },
  async getHospitalById(id: string) {
    const { data, error } = await supabase.from('hospitals').select('*').eq('id', id).single();
    if (error) return null;
    return data;
  },
  async getDoctors(): Promise<Doctor[]> {
    const { data, error } = await supabase.from('doctors').select('*, hospitals(name)');
    if (error) { console.error('Error fetching doctors', error); return []; }
    return data.map(d => ({
      id: d.id, name: d.full_name, specialization: d.specialization, hospital: d.hospitals?.name || 'Unknown', status: d.status as any, contact: d.contact_number
    }));
  },
  async getDoctorProfile(doctorId: string) {
    const { data, error } = await supabase.from('doctors').select('*, hospitals(name)').eq('id', doctorId).single();
    if (error || !data) return null;
    return {
      name: data.full_name,
      hospital: data.hospitals?.name || 'Unknown',
      specialization: data.specialization,
      contact: data.contact_number,
      email: '' // Not stored in public table
    };
  },
  async updateDoctorProfile(doctorId: string, updates: { specialization: string, hospital_id: string, contact_number: string }) {
    const { data, error } = await supabase.from('doctors').update(updates).eq('id', doctorId);
    if (error) throw error;
    return data;
  },

  async getPatients(): Promise<Patient[]> {
    const { data, error } = await supabase.from('patients').select('*');
    if (error) { console.error('Error fetching patients', error); return []; }
    return data.map(p => ({
      id: p.id, name: p.full_name, age: p.age, gender: p.gender, registeredAt: p.created_at
    }));
  },
  async getAllReports(): Promise<PatientReport[]> {
    const { data, error } = await supabase.from('reports').select('*');
    if (error) { console.error(error); return []; }
    return data.map(r => ({
      id: r.id, title: r.title, type: r.type, date: r.created_at, isSensitive: r.is_sensitive, hospital: r.hospital_context || 'Unknown', filePath: r.file_path
    }));
  },
  async getAllRequests(): Promise<any[]> {
    const { data } = await supabase.from('access_requests').select('*');
    return data || [];
  },
  async getSystemAnalytics() {
    const [hospitals, doctors, patients, reports] = await Promise.all([
      supabase.from('hospitals').select('*', { count: 'exact', head: true }),
      supabase.from('doctors').select('*', { count: 'exact', head: true }),
      supabase.from('patients').select('*', { count: 'exact', head: true }),
      supabase.from('reports').select('*', { count: 'exact', head: true })
    ]);
    return {
      totalHospitals: hospitals.count || 0,
      totalDoctors: doctors.count || 0,
      totalPatients: patients.count || 0,
      totalReports: reports.count || 0,
      pendingRequests: 0,
      approvedRequests: 0
    };
  },

  // Hospital Methods
  async getHospitalReports(hospitalId: string): Promise<PatientReport[]> {
    const { data, error } = await supabase.from('reports').select('*, patients(full_name)').eq('hospital_id', hospitalId);
    if (error) return [];
    return data.map(r => ({
      id: r.id, title: r.title, type: r.type, date: r.created_at, isSensitive: r.is_sensitive, hospital: r.hospital_context || 'Unknown', filePath: r.file_path, patientId: r.patient_id, patientName: (r.patients as any)?.full_name || 'Unknown Patient'
    }));
  },
  async getHospitalPatients(hospitalId: string): Promise<Patient[]> {
    const { data, error } = await supabase.from('reports').select('patient_id, patients(*)').eq('hospital_id', hospitalId);
    if (error || !data) return [];
    
    // Extract unique patients
    const uniquePatients = new Map<string, Patient>();
    data.forEach(r => {
      const p = r.patients as any;
      if (p && !uniquePatients.has(p.id)) {
        uniquePatients.set(p.id, {
          id: p.id,
          name: p.full_name,
          age: p.age,
          gender: p.gender,
          registeredAt: p.created_at
        });
      }
    });
    return Array.from(uniquePatients.values());
  },
  async getHospitalDoctorsById(hospitalId: string): Promise<Doctor[]> {
    const { data, error } = await supabase.from('doctors').select('*, hospitals(name)').eq('hospital_id', hospitalId);
    if (error) return [];
    return data.map(d => ({
      id: d.id, name: d.full_name, specialization: d.specialization, hospital: (d.hospitals as any)?.name || 'Unknown', status: d.status as any, contact: d.contact_number
    }));
  },
  async toggleDoctorStatus(id: string): Promise<boolean> {
    const { data } = await supabase.from('doctors').select('status').eq('id', id).single();
    if (data) {
      const newStatus = data.status === 'active' ? 'inactive' : 'active';
      const { error } = await supabase.from('doctors').update({ status: newStatus }).eq('id', id);
      return !error;
    }
    return false;
  },
  async getHospitalPatientActivity(_hospitalName: string): Promise<PatientActivity[]> {
    return []; // Future scope
  },
  async getHospitalRequests(_hospitalName: string): Promise<HospitalRequest[]> {
    return []; // Future scope
  },
  async getHospitalAnalyticsById(hospitalId: string) {
    const docs = await this.getHospitalDoctorsById(hospitalId);
    return {
      doctorsOnDuty: docs.filter(d => d.status === 'active').length,
      totalDoctors: docs.length,
      availableBeds: 0, 
      todaysAppointments: 0, 
      pendingRequests: 0
    };
  },

  // Patient Methods
  async getEcosystemDoctors(): Promise<Doctor[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    // Get hospitals patient has visited
    const { data: reports } = await supabase.from('reports').select('hospital_context').eq('patient_id', user.id);
    if (!reports || reports.length === 0) return [];
    
    const hospitalNames = Array.from(new Set(reports.map(r => r.hospital_context).filter(Boolean)));
    if (hospitalNames.length === 0) return [];
    
    // Get doctors from those hospitals
    const { data, error } = await supabase.from('doctors').select('*, hospitals!inner(name)').in('hospitals.name', hospitalNames);
    if (error || !data) return [];
    
    return data.map(d => ({
      id: d.id, name: d.full_name, specialization: d.specialization, hospital: (d.hospitals as any)?.name || 'Unknown', status: d.status as any, contact: d.contact_number
    }));
  },
  async getPatientReports(patientId?: string): Promise<PatientReport[]> {
    let targetUserId = patientId;
    if (!targetUserId) {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];
      targetUserId = user.id;
    }
    const { data, error } = await supabase.from('reports').select('*').eq('patient_id', targetUserId);
    if (error) return [];
    return data.map(r => ({
      id: r.id, title: r.title, type: r.type, date: r.created_at, isSensitive: r.is_sensitive, hospital: r.hospital_context || 'Unknown', filePath: r.file_path
    }));
  },
  async getReportFileUrl(filePath: string): Promise<string> {
    const { data, error } = await supabase.storage.from('medical_records').createSignedUrl(filePath, 3600);
    if (error || !data) throw new Error("Could not retrieve file URL.");
    return data.signedUrl;
  },
  async uploadPatientReport(file: File, report: Omit<PatientReport, 'id' | 'filePath' | 'date'>): Promise<PatientReport> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("No user");
    
    // Upload to Storage
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`;
    const filePath = `${user.id}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('medical_records')
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    // Save to Database
    const { data, error } = await supabase.from('reports').insert({
      patient_id: user.id,
      title: report.title,
      type: report.type,
      is_sensitive: report.isSensitive,
      hospital_context: report.hospital,
      file_path: filePath,
      uploaded_by: user.id
    }).select().single();
    
    if (error) throw error;
    
    return {
      id: data.id, title: data.title, type: data.type, date: data.created_at, isSensitive: data.is_sensitive, hospital: data.hospital_context || 'Unknown', filePath: data.file_path
    };
  },
  async toggleReportSensitivity(id: string): Promise<boolean> {
    const { data } = await supabase.from('reports').select('is_sensitive').eq('id', id).single();
    if (data) {
      const { error } = await supabase.from('reports').update({ is_sensitive: !data.is_sensitive }).eq('id', id);
      return !error;
    }
    return false;
  },
  async getPatientNotifications(): Promise<PatientNotification[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];
    const { data, error } = await supabase.from('notifications').select('*').eq('user_id', user.id);
    if (error) return [];
    return data.map(n => ({
      id: n.id, title: n.title, message: n.message, date: n.created_at, isRead: n.is_read
    }));
  },
  async markNotificationRead(id: string): Promise<boolean> {
    const { error } = await supabase.from('notifications').update({ is_read: true }).eq('id', id);
    return !error;
  },
  async getPatientRequests(): Promise<PatientRequest[]> {
    return []; // Future scope
  },
  async getPatientDashboardStats() {
    const notifications = await this.getPatientNotifications();
    return {
      unreadNotifications: notifications.filter(n => !n.isRead).length,
      activePrescriptions: 0,
      pendingRequests: 0
    };
  },

  // Doctor Methods
  async searchPatients(query: string): Promise<Patient[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];
    
    // Get doctor's hospital name
    const { data: docData } = await supabase.from('doctors').select('hospitals(name)').eq('id', user.id).single();
    const doctorHospitalName = (docData?.hospitals as any)?.name;
    if (!doctorHospitalName) return [];

    // Search patients who have a report where hospital_context matches
    const { data, error } = await supabase.from('patients')
      .select('*, reports!inner(hospital_context)')
      .eq('reports.hospital_context', doctorHospitalName)
      .ilike('full_name', `%${query}%`);
      
    if (error || !data) return [];

    // Deduplicate patients
    const uniquePatientsMap = new Map();
    data.forEach(p => uniquePatientsMap.set(p.id, p));
    const uniquePatients = Array.from(uniquePatientsMap.values());

    return uniquePatients.map((p: any) => ({
      id: p.id, name: p.full_name, age: p.age, gender: p.gender, registeredAt: p.created_at
    }));
  },
  async getDoctorAccessRequests(): Promise<DoctorAccessRequest[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];
    const { data, error } = await supabase.from('access_requests').select('*').eq('doctor_id', user.id);
    if (error) return [];
    return data.map(a => ({
      id: a.id, reportId: a.report_id, patientId: a.patient_id, doctorId: a.doctor_id, status: a.status as any, date: a.created_at
    }));
  },
  async uploadDoctorPrescription(metadata: { patientId: string, title: string, type: string }): Promise<PatientReport> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("No user");
    
    // Fetch the doctor's associated hospital name dynamically
    const { data: docData } = await supabase.from('doctors').select('hospitals(name)').eq('id', user.id).single();
    const doctorHospitalName = (docData?.hospitals as any)?.name || 'Unknown Hospital';
    
    const { data, error } = await supabase.from('reports').insert({
      patient_id: metadata.patientId,
      title: metadata.title,
      type: metadata.type,
      is_sensitive: false,
      hospital_context: doctorHospitalName,
      uploaded_by: user.id
    }).select().single();
    
    if (error) throw error;
    
    return {
      id: data.id, title: data.title, type: data.type, date: data.created_at, isSensitive: data.is_sensitive, hospital: data.hospital_context || 'Unknown', filePath: data.file_path
    };
  },

  // Upsert Profile Methods
  async upsertPatient(user: any, formData: any) {
    if (!user || !user.id) return;
    await supabase.from('patients').upsert({
      id: user.id,
      full_name: formData.full_name || user.email,
      age: formData.age ? parseInt(formData.age) : null,
      gender: formData.gender || null,
      contact_number: formData.contact_number || null
    });
  },

  async upsertHospital(user: any, formData: any) {
    if (!user || !user.id) return;
    await supabase.from('hospitals').upsert({
      id: user.id,
      name: formData.hospital_name || 'Unnamed Facility',
      address: formData.address || null,
      contact_number: formData.contact_number || null
    });
  },

  async upsertDoctor(user: any, formData: any, hospitalId: string | null = null) {
    if (!user || !user.id) return;
    const updateData: any = {
      id: user.id,
      full_name: formData.full_name || user.email,
      specialization: formData.specialization || 'General',
      contact_number: formData.contact_number || null
    };
    if (hospitalId) updateData.hospital_id = hospitalId;
    await supabase.from('doctors').upsert(updateData);
  },

  // Deletion Methods
  async deletePatientData(): Promise<boolean> {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) await supabase.from('patients').delete().eq('id', user.id);
    return true;
  },

  async deleteDoctorData(): Promise<boolean> {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) await supabase.from('doctors').delete().eq('id', user.id);
    return true;
  },

  async checkHospitalHasDoctors(hospitalName: string): Promise<boolean> {
    const { data } = await supabase.from('doctors').select('id, hospitals!inner(name)').eq('hospitals.name', hospitalName).limit(1);
    return !!(data && data.length > 0);
  },

  async deleteHospitalData(): Promise<boolean> {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) await supabase.from('hospitals').delete().eq('id', user.id);
    return true;
  },

  async searchProfiles(query: string): Promise<any[]> {
    if (!query || query.trim() === '') return [];
    
    const [hospitalsRes, doctorsRes, patientsRes] = await Promise.all([
      supabase.from('hospitals').select('id, name, location, contact_number').ilike('name', `%${query}%`).limit(5),
      supabase.from('doctors').select('id, full_name, specialization, hospital_name, hospitals(name)').ilike('full_name', `%${query}%`).limit(5),
      supabase.from('patients').select('id, full_name, age, gender').ilike('full_name', `%${query}%`).limit(5)
    ]);

    const results: any[] = [];
    
    if (hospitalsRes.data) {
      results.push(...hospitalsRes.data.map(h => ({
        id: h.id,
        name: h.name,
        role: 'hospital',
        details: h
      })));
    }
    
    if (doctorsRes.data) {
      results.push(...doctorsRes.data.map(d => ({
        id: d.id,
        name: d.full_name,
        role: 'doctor',
        hospital_name: d.hospital_name || (d.hospitals as any)?.name,
        details: d
      })));
    }
    
    if (patientsRes.data) {
      results.push(...patientsRes.data.map(p => ({
        id: p.id,
        name: p.full_name,
        role: 'patient',
        details: p
      })));
    }

    return results;
  }
};
