import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectTrigger, SelectContent, SelectItem } from './ui/select';
import { Product, Review, ViewType } from '../types';
import Navigation from './Navigation';

interface ProductDetailViewProps {
  setCurrentView: (view: ViewType) => void;
  getCartItemsCount: () => number;
  wishlistLength: number;
  selectedProduct: Product | null;
  setSelectedProduct: (product: Product | null) => void;
  products: Product[];
  addToWishlist: (product: Product) => void;
  isInWishlist: (id: string) => boolean;
  reviews: {[productId: string]: Review[]};
  addReview: (productId: string, rating: number, comment: string, author: string) => void;
  getAverageRating: (id: string) => number;
}

import { useReviews } from '../hooks/useReviews';

interface InquiryForm {
  name: string;
  email: string;
  phone: string;
  quantity: string;
  message: string;
}

const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  setCurrentView,
  //getCartItemsCount,
  wishlistLength,
  selectedProduct,
  setSelectedProduct,
  products,
  addToWishlist,
  isInWishlist,
  getAverageRating,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [newReview, setNewReview] = useState({
    rating: 5,
    comment: '',
    author: ''
  });
  const [showInquiryModal, setShowInquiryModal] = useState(false);
  const [inquiryForm, setInquiryForm] = useState<InquiryForm>({
    name: '',
    email: '',
    phone: '',
    quantity: '',
    message: '',
  });

  const { reviews, addReview, loading: reviewsLoading, error: reviewsError, refetch: refetchReviews } = useReviews(selectedProduct ? selectedProduct.id : '');

  useEffect(() => {
    setCurrentImageIndex(0);
  }, [selectedProduct]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [selectedProduct]);

  useEffect(() => {
    if (selectedProduct && selectedProduct.images && selectedProduct.images.length > 1) {
      const interval = setInterval(() => {
        setCurrentImageIndex((prev) => (prev + 1) % selectedProduct.images.length);
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [selectedProduct]);

  if (!selectedProduct) {
    setCurrentView('store');
    return null;
  }

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newReview.author && newReview.comment) {
      try {
        await addReview(newReview.author, newReview.rating, newReview.comment);
        setNewReview({ rating: 5, comment: '', author: '' });
        refetchReviews();
      } catch (error) {
        alert('Failed to submit review. Please try again later.');
      }
    }
  };

  const relatedProducts = products.filter(p =>
    p.category === selectedProduct.category && p.id !== selectedProduct.id
  ).slice(0, 4);

  return (
    <div className="min-h-screen bg-background">
      <Navigation
        setCurrentView={setCurrentView}
       // getCartItemsCount={getCartItemsCount}
        wishlistLength={wishlistLength}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Button
          variant="outline"
          onClick={() => setCurrentView('store')}
          className="mb-6"
        >
          ← Back to Store
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Product Image Slider */}
          <div className="relative">
            <img
              src={selectedProduct.images && selectedProduct.images.length > currentImageIndex ? selectedProduct.images[currentImageIndex] : ''}
              alt={`Detailed view of ${selectedProduct.name} showing premium quality and features`}
              className="w-full h-96 object-cover rounded-lg shadow-lg"
            />
            {selectedProduct.images && selectedProduct.images.length > 1 && (
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                {selectedProduct.images.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`w-3 h-3 rounded-full ${currentImageIndex === index ? 'bg-primary' : 'bg-gray-300'}`}
                    aria-label={`View image ${index + 1}`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            <span className="text-sm bg-secondary text-secondary-foreground px-3 py-1 rounded-full">
              {selectedProduct.category}
            </span>
            <h1 className="text-3xl font-bold mt-4 mb-4">{selectedProduct.name}</h1>

            <div className="flex items-center space-x-2 mb-4">
              <div className="flex items-center space-x-1">
                {[1,2,3,4,5].map(star => (
                  <span key={star} className={`text-lg ${star <= getAverageRating(selectedProduct.id) ? 'text-yellow-500' : 'text-gray-300'}`}>★</span>
                ))}
              </div>
              <span className="text-muted-foreground">
                ({reviews.length} reviews)
              </span>
            </div>

            <p className="text-4xl font-bold text-primary mb-4">${selectedProduct.price}</p>

            <p className="text-muted-foreground mb-6 leading-relaxed">
              {selectedProduct.description}
            </p>

            <div className="mb-6">
              <p className="text-sm text-muted-foreground">
                Stock: <span className={selectedProduct.stock > 10 ? 'text-green-600' : 'text-red-600'}>
                  {selectedProduct.stock > 0 ? `${selectedProduct.stock} available` : 'Out of stock'}
                </span>
              </p>
            </div>

            <div className="flex items-center space-x-4 mb-6">
              <Label htmlFor="quantity">Quantity:</Label>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  -
                </Button>
                <span className="w-8 text-center">{quantity}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setQuantity(Math.min(selectedProduct.stock, quantity + 1))}
                >
                  +
                </Button>
              </div>
            </div>

            <div className="flex space-x-4">
              <Button
                onClick={() => setShowInquiryModal(true)}
                className="flex-1"
              >
                Inquire for Bulk Order
              </Button>
              <Button
                variant="outline"
                onClick={() => addToWishlist(selectedProduct)}
                className={isInWishlist(selectedProduct.id) ? 'text-red-500 border-red-500' : ''}
              >
                {isInWishlist(selectedProduct.id) ? 'Remove from Wishlist' : 'Add to Wishlist'}
              </Button>
            </div>
          </div>
        </div>

        {/* Inquiry Modal */}
        {showInquiryModal && selectedProduct && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full">
              <h3 className="text-xl font-bold mb-4">Inquiry for {selectedProduct.name}</h3>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    const response = await fetch('http://localhost:3002/api/inquiries', {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                      },
                      body: JSON.stringify({
                        productId: selectedProduct.id,
                        productName: selectedProduct.name,
                        customerName: inquiryForm.name,
                        email: inquiryForm.email,
                        phone: inquiryForm.phone,
                        quantity: parseInt(inquiryForm.quantity, 10),
                        message: inquiryForm.message,
                      }),
                    });
                    if (!response.ok) {
                      throw new Error('Failed to submit inquiry');
                    }
                    alert('Inquiry submitted successfully!');
                    setShowInquiryModal(false);
                    setInquiryForm({ name: '', email: '', phone: '', quantity: '', message: '' });
                  } catch (error) {
                    alert('Error submitting inquiry. Please try again later.');
                  }
                }}
              >
                <input
                  type="text"
                  placeholder="Your Name"
                  value={inquiryForm.name}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, name: e.target.value })}
                  required
                  className="w-full mb-2 p-2 border border-gray-300 rounded"
                />
                <input
                  type="email"
                  placeholder="Your Email"
                  value={inquiryForm.email}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, email: e.target.value })}
                  required
                  className="w-full mb-2 p-2 border border-gray-300 rounded"
                />
                <input
                  type="tel"
                  placeholder="Your Phone"
                  value={inquiryForm.phone}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, phone: e.target.value })}
                  className="w-full mb-2 p-2 border border-gray-300 rounded"
                />
                <input
                  type="number"
                  placeholder="Quantity"
                  value={inquiryForm.quantity}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, quantity: e.target.value })}
                  required
                  min={1}
                  className="w-full mb-2 p-2 border border-gray-300 rounded"
                />
                <Textarea
                  placeholder="Additional Message"
                  value={inquiryForm.message}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, message: e.target.value })}
                  className="w-full mb-4"
                />
                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setShowInquiryModal(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Submit Inquiry</Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Reviews Section */}
        <div className="mb-12">
          <h3 className="text-2xl font-bold mb-6">Customer Reviews</h3>

          {/* Add Review Form */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Write a Review</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddReview} className="space-y-4">
                <div>
                  <Label htmlFor="reviewAuthor">Your Name</Label>
                  <Input
                    id="reviewAuthor"
                    value={newReview.author}
                    onChange={(e) => setNewReview(prev => ({...prev, author: e.target.value}))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="rating">Rating</Label>
                  <Select
                    value={newReview.rating.toString()}
                    onValueChange={(value) => setNewReview(prev => ({...prev, rating: parseInt(value)}))}
                  >
                    <SelectTrigger>
                      {newReview.rating ? `${newReview.rating} Star${newReview.rating !== 1 ? 's' : ''}` : 'Select rating'}
                    </SelectTrigger>
                    <SelectContent>
                      {[5,4,3,2,1].map(rating => (
                        <SelectItem key={rating} value={rating.toString()}>
                          {rating} Star{rating !== 1 ? 's' : ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="reviewComment">Your Review</Label>
                  <Textarea
                    id="reviewComment"
                    value={newReview.comment}
                    onChange={(e) => setNewReview(prev => ({...prev, comment: e.target.value}))}
                    placeholder="Share your experience with this product..."
                    required
                  />
                </div>
                <Button type="submit">Submit Review</Button>
              </form>
            </CardContent>
          </Card>

          {/* Reviews List */}
          <div className="space-y-4">
            {reviewsLoading && (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Loading reviews...</p>
              </div>
            )}
            {reviewsError && (
              <div className="text-center py-8">
                <p className="text-red-600">Error loading reviews: {reviewsError}</p>
                <Button
                  variant="outline"
                  onClick={refetchReviews}
                  className="mt-2"
                >
                  Try Again
                </Button>
              </div>
            )}
            {!reviewsLoading && !reviewsError && reviews.filter(review => review.status === 'approved').map((review, index) => (
              <Card key={index}>
                <CardContent className="pt-6">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-semibold">{review.author}</h4>
                    <div className="flex items-center space-x-1">
                      {[1,2,3,4,5].map(star => (
                        <span key={star} className={`text-sm ${star <= review.rating ? 'text-yellow-500' : 'text-gray-300'}`}>★</span>
                      ))}
                    </div>
                  </div>
                  <p className="text-muted-foreground">{review.comment}</p>
                </CardContent>
              </Card>
            ))}
            {!reviewsLoading && !reviewsError && reviews.filter(review => review.status === 'approved').length === 0 && (
              <p className="text-center text-muted-foreground py-8">No reviews yet. Be the first to review this product!</p>
            )}
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div>
            <h3 className="text-2xl font-bold mb-6">Related Products</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map(product => (
                <Card key={product.id} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => { setSelectedProduct(product); setCurrentView('product'); }}>
                  <CardHeader className="p-0">
                    <img
                      src={product.images && product.images.length > 0 ? product.images[0] : ''}
                      alt={`${product.name} related product with similar features and quality`}
                      className="w-full h-48 object-cover rounded-t-lg"
                    />
                  </CardHeader>
                  <CardContent className="p-4">
                    <CardTitle className="text-lg mb-2">{product.name}</CardTitle>
                    <div className="flex justify-between items-center">
                      <span className="text-xl font-bold text-primary">${product.price}</span>
                      <div className="flex items-center space-x-1">
                        {[1,2,3,4,5].map(star => (
                          <span key={star} className={`text-xs ${star <= getAverageRating(product.id) ? 'text-yellow-500' : 'text-gray-300'}`}>★</span>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetailView;
