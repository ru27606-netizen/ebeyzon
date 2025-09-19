import { useState, useEffect } from 'react';
import { Review } from '../types';

const API_BASE_URL = (import.meta as any).env.VITE_API_BASE_URL || '/api';

export const useAllReviews = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch all reviews
  const fetchReviews = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${API_BASE_URL}/reviews`);
      if (!response.ok) {
        throw new Error('Failed to fetch reviews');
      }
      const data = await response.json();
      setReviews(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error fetching reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  // Update review status
  const updateReviewStatus = async (id: string, status: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/reviews/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        throw new Error('Failed to update review');
      }

      setReviews(prev => prev.map(review =>
        review.id === id ? { ...review, status: status as 'pending' | 'approved' | 'rejected' } : review
      ));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update review');
      console.error('Error updating review:', err);
      throw err;
    }
  };

  // Delete review
  const deleteReview = async (id: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/reviews/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete review');
      }

      setReviews(prev => prev.filter(review => review.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete review');
      console.error('Error deleting review:', err);
      throw err;
    }
  };

  // Add review
  const addReview = async (productId: string, rating: number, comment: string, author: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ productId, rating, comment, author }),
      });

      if (!response.ok) {
        throw new Error('Failed to add review');
      }

      const data = await response.json();
      const newReview: Review = {
        id: data.id,
        productId: data.productId,
        rating: data.rating,
        comment: data.comment,
        author: data.author,
        date: data.date,
        status: data.status as 'pending' | 'approved' | 'rejected'
      };
      setReviews(prev => [...prev, newReview]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add review');
      console.error('Error adding review:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  return {
    reviews,
    loading,
    error,
    updateReviewStatus,
    deleteReview,
    addReview,
    refetch: fetchReviews,
  };
};
