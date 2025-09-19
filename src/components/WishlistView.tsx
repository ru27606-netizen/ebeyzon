import React, { useState } from 'react';
import CloudImage from './ui/cloud-image';
import { Button } from './ui/button';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Product, Review, ViewType } from '../types';
import Navigation from './Navigation';

interface WishlistViewProps {
  setCurrentView: (view: ViewType) => void;
  getCartItemsCount: () => number;
  wishlist: Product[];
  products: Product[];
  viewProduct: (product: Product) => void;
  addToWishlist: (product: Product) => void;
  isInWishlist: (id: string) => boolean;
  getAverageRating: (id: string) => number;
  reviews: {[productId: string]: Review[]};
}

const WishlistView: React.FC<WishlistViewProps> = ({
  setCurrentView,
  wishlist,
  viewProduct,
  addToWishlist,
  // isInWishlist,
  getAverageRating,
  reviews,
}) => {
  const [inquiryProduct, setInquiryProduct] = useState<Product | null>(null);
  const [inquiryForm, setInquiryForm] = useState({
    name: '',
    email: '',
    phone: '',
    quantity: '',
    message: '',
  });

  return (
    <div className="min-h-screen bg-background">
      <Navigation
        setCurrentView={setCurrentView}
        wishlistLength={wishlist.length}
      />

      {/* Inquiry Modal */}
      {inquiryProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-xl font-bold mb-4">Inquiry for {inquiryProduct.name}</h3>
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
                      productId: inquiryProduct?.id,
                      productName: inquiryProduct?.name,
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
                  setInquiryProduct(null);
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
              <textarea
                placeholder="Additional Message"
                value={inquiryForm.message}
                onChange={(e) => setInquiryForm({ ...inquiryForm, message: e.target.value })}
                className="w-full mb-4 p-2 border border-gray-300 rounded"
                rows={4}
              />
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setInquiryProduct(null)}>
                  Cancel
                </Button>
                <Button type="submit">Submit Inquiry</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-primary text-primary-foreground py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Your Wishlist</h1>
          <p className="text-xl opacity-90">
            {wishlist.length > 0
              ? `${wishlist.length} item${wishlist.length > 1 ? 's' : ''} saved for later`
              : 'No items in your wishlist yet'
            }
          </p>
        </div>
      </div>

      {/* Wishlist Items */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {wishlist.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {wishlist.map(product => (
              <Card key={product.id} className="hover:shadow-xl transition-all duration-300 border-0 shadow-md hover:-translate-y-1 group">
                <CardHeader className="p-0 overflow-hidden rounded-t-lg">
                  <CloudImage
                    src={product.images && product.images.length > 0 ? product.images[0] : ''}
                    alt={`Wishlist item ${product.name} saved for later purchase`}
                    width={400}
                    height={192}
                    className="w-full h-48 object-cover transition-transform duration-500 ease-in-out group-hover:scale-105"
                  />
                </CardHeader>
                <CardContent className="p-5">
                  <div className="flex justify-between items-start mb-3">
                    <CardTitle className="text-lg font-semibold">{product.name}</CardTitle>
                    <span className="text-sm bg-primary/10 text-primary px-2 py-1 rounded-full">
                      {product.category}
                    </span>
                  </div>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xl font-bold text-primary">${product.price}</span>
                    <div className="text-sm text-muted-foreground">Stock: {product.stock}</div>
                  </div>
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center space-x-1">
                      {[1,2,3,4,5].map(star => (
                        <span key={star} className={`text-sm transition-colors duration-200 ${star <= getAverageRating(product.id) ? 'text-yellow-500' : 'text-gray-300'}`}>★</span>
                      ))}
                      <span className="text-sm text-muted-foreground ml-1">({reviews[product.id]?.length || 0})</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => addToWishlist(product)}
                      className="text-red-500 hover:text-red-600 hover:bg-red-50 transition-colors duration-200"
                    >
                      ♥
                    </Button>
                  </div>
                  <div className="flex space-x-3">
                    <Button
                      className="flex-1 hover:scale-105 transition-transform duration-200"
                      onClick={() => setInquiryProduct(product)}
                    >
                      Inquire for Bulk
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => viewProduct(product)}
                      className="flex-1 hover:scale-105 transition-transform duration-200"
                    >
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">💝</div>
            <h3 className="text-2xl font-bold mb-4 text-primary">Your wishlist is empty</h3>
            <p className="text-muted-foreground text-lg mb-8">
              Start exploring our products and save items you're interested in for later.
            </p>
            <Button
              size="lg"
              onClick={() => setCurrentView('store')}
              className="px-8 py-3 hover:scale-105 transition-transform duration-200"
            >
              Browse Products
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default WishlistView;
