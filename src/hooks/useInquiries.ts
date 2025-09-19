import { useState, useEffect } from 'react';

export interface Inquiry {
  id: string;
  productId: string;
  productName: string;
  customerName: string;
  email: string;
  phone?: string;
  quantity: number;
  message?: string;
  date: string;
  status: 'pending' | 'responded' | 'completed' | 'cancelled';
}

const API_BASE_URL = (import.meta as any).env.VITE_API_BASE_URL || '/api';

export const useInquiries = () => {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInquiries = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/inquiries`);
      if (!response.ok) {
        throw new Error('Failed to fetch inquiries');
      }
      const data = await response.json();
      setInquiries(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const submitInquiry = async (inquiryData: Omit<Inquiry, 'id' | 'date' | 'status'>) => {
    try {
      const response = await fetch(`${API_BASE_URL}/inquiries`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(inquiryData),
      });

      if (!response.ok) {
        throw new Error('Failed to submit inquiry');
      }

      const newInquiry = await response.json();
      setInquiries(prev => [newInquiry, ...prev]);
      return newInquiry;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      throw err;
    }
  };

  const updateInquiryStatus = async (id: string, status: Inquiry['status']) => {
    try {
      const response = await fetch(`${API_BASE_URL}/inquiries/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        throw new Error('Failed to update inquiry status');
      }

      setInquiries(prev =>
        prev.map(inquiry =>
          inquiry.id === id ? { ...inquiry, status } : inquiry
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      throw err;
    }
  };

  const deleteInquiry = async (id: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/inquiries/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete inquiry');
      }

      setInquiries(prev => prev.filter(inquiry => inquiry.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      throw err;
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, []);

  return {
    inquiries,
    loading,
    error,
    submitInquiry,
    updateInquiryStatus,
    deleteInquiry,
    refetch: fetchInquiries,
  };
};
