import { supabase } from '../lib/supabase';
import { notificationService } from './notificationService';

export interface AccessRequestData {
  id: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  patient_id?: string;
  doctor_id?: string;
  report_id: string;
  reports: {
    title: string;
    type: string;
  } | null;
}

export const accessService = {
  async requestAccess(reportId: string, patientId: string): Promise<void> {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) throw new Error('Not authenticated');

    const { error } = await supabase
      .from('access_requests')
      .insert([
        {
          doctor_id: user.user.id,
          patient_id: patientId,
          report_id: reportId,
          status: 'pending'
        }
      ]);

    if (error) throw error;
    
    // Notify the patient
    await notificationService.createNotification(
      patientId, 
      'Doctor Access Request', 
      'A doctor has requested access to one of your confidential reports. Please review the request.'
    );
  },

  async getRequestsForDoctor(): Promise<AccessRequestData[]> {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('access_requests')
      .select(`
        id,
        status,
        created_at,
        patient_id,
        report_id,
        reports ( title, type )
      `)
      .eq('doctor_id', user.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    // TypeScript typing workaround for PostgREST joins
    return data as any as AccessRequestData[];
  },

  async getRequestsForPatient(): Promise<AccessRequestData[]> {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('access_requests')
      .select(`
        id,
        status,
        created_at,
        doctor_id,
        report_id,
        reports ( title, type )
      `)
      .eq('patient_id', user.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as any as AccessRequestData[];
  },

  async updateRequestStatus(requestId: string, status: 'approved' | 'rejected'): Promise<void> {
    const { data: request } = await supabase.from('access_requests').select('doctor_id').eq('id', requestId).single();

    const { error } = await supabase
      .from('access_requests')
      .update({ status })
      .eq('id', requestId);

    if (error) throw error;

    if (request?.doctor_id) {
      await notificationService.createNotification(
        request.doctor_id, 
        `Access Request ${status.charAt(0).toUpperCase() + status.slice(1)}`, 
        `Your request to access a confidential report has been ${status} by the patient.`
      );
    }
  }
};
