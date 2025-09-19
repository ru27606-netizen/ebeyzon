import React, { useState } from 'react';
import CloudImage from './ui/cloud-image';
import { Button } from './ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/card';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { CategoryDropdown } from './ui/select';
import { Product, Review, ViewType } from '../types';
import Navigation from './Navigation';

interface StoreViewProps {
  setCurrentView: (view: ViewType) => void;
  getCartItemsCount: () => number;
  wishlist: Product[];
  products: Product[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  viewProduct: (product: Product) => void;
  addToWishlist: (product: Product) => void;
  isInWishlist: (id: string) => boolean;
  getAverageRating: (id: string) => number;
  reviews: {[productId: string]: Review[]};
}

const StoreView: React.FC<StoreViewProps> = ({
  setCurrentView,
 // getCartItemsCount,
  wishlist,
  products,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  viewProduct,
  addToWishlist,
  isInWishlist,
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

  // Compute categories dynamically from products
  const categories = React.useMemo(() => {
    const uniqueCategories = Array.from(new Set(products.map(p => p.category)));
    uniqueCategories.sort();
    return uniqueCategories;
  }, [products]);

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const featuredProducts = products.filter(product => product.featured);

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
              <Textarea
                placeholder="Additional Message"
                value={inquiryForm.message}
                onChange={(e) => setInquiryForm({ ...inquiryForm, message: e.target.value })}
                className="w-full mb-4"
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

      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-primary via-primary/90 to-primary/70 text-primary-foreground py-24 overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-6xl font-extrabold mb-6 leading-tight">
            Welcome to Ebeyzon
          </h1>
          <p className="text-xl md:text-2xl mb-4 opacity-90">
            Your trusted partner for bulk product export inquiries
          </p>
          <p className="text-lg mb-10 max-w-2xl mx-auto opacity-80">
            Discover premium quality products at wholesale prices. Connect with suppliers worldwide for your business needs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              variant="secondary"
              onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-8 py-3 text-lg font-semibold hover:scale-105 transition-transform duration-200"
            >
              Explore Products
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => document.getElementById('featured')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-8 py-3 text-lg font-semibold border-primary-foreground/70 text-black hover:bg-primary-foreground/20 hover:scale-105 transition-all duration-200"
            >
              Featured Items
            </Button>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-background to-transparent"></div>
      </div>

      {/* Featured Products */}
      <div id="featured" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h3 className="text-4xl font-bold mb-4 text-primary">Featured Products</h3>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Discover our handpicked selection of premium products, perfect for bulk orders and export.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {featuredProducts.map(product => (
            <Card key={product.id} className="group cursor-pointer hover:shadow-xl transition-all duration-300 border-0 shadow-md hover:-translate-y-1">
              <CardHeader className="p-0 overflow-hidden rounded-t-lg">
                  <CloudImage
                    src={product.images && product.images.length > 0 ? (product.images[0].startsWith('http') ? product.images[0] : `/uploads/${product.images[0].split('/').pop()}`) : ''}
                    alt={`${product.name} product image showing quality and premium design`}
                    width={400}
                    height={192}
                    className="w-full h-48 object-cover transition-transform duration-500 ease-in-out group-hover:scale-110"
                  />
              </CardHeader>
              <CardContent className="p-6">
                <CardTitle className="text-xl mb-3 group-hover:text-primary transition-colors duration-200 font-semibold">{product.name}</CardTitle>
                <CardDescription className="mb-4 text-sm leading-relaxed">{product.description}</CardDescription>
                <div className="flex justify-between items-center mb-3">
                  <span className="text-2xl font-bold text-primary">${product.price}</span>
                  <div className="flex items-center space-x-1">
                    {[1,2,3,4,5].map(star => (
                      <span key={star} className={`text-sm transition-colors duration-200 ${star <= getAverageRating(product.id) ? 'text-yellow-500' : 'text-gray-300'}`}>★</span>
                    ))}
                    <span className="text-sm text-muted-foreground ml-1">({reviews[product.id]?.length || 0})</span>
                  </div>
                </div>
                <div className="flex space-x-3">
                  <Button onClick={() => setInquiryProduct(product)} className="flex-1 hover:scale-105 transition-transform duration-200">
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
        {featuredProducts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">No featured products available at the moment.</p>
          </div>
        )}
      </div>

      {/* Wishlist Section */}
      {wishlist.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 bg-gradient-to-r from-muted/30 to-muted/60">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold mb-4 text-primary">Your Wishlist</h3>
            <p className="text-muted-foreground">Items you've saved for later. Ready to make a bulk inquiry?</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {wishlist.slice(0, 4).map(product => (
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
                  <CardTitle className="text-lg mb-3 font-semibold">{product.name}</CardTitle>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xl font-bold text-primary">${product.price}</span>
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
                    <Button onClick={() => setInquiryProduct(product)} className="flex-1 hover:scale-105 transition-transform duration-200" size="sm">
                      Inquire for Bulk
                    </Button>
                    <Button variant="outline" onClick={() => viewProduct(product)} className="flex-1 hover:scale-105 transition-transform duration-200" size="sm">
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          {wishlist.length > 4 && (
            <div className="text-center mt-10">
              <Button variant="outline" className="px-6 py-3 hover:scale-105 transition-transform duration-200">
                View All Wishlist Items ({wishlist.length})
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Search and Filter Section */}
      <div id="products" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold mb-4 text-primary">Explore Our Products</h3>
          <p className="text-muted-foreground">Find the perfect items for your bulk export needs</p>
        </div>
        <div className="flex flex-col md:flex-row gap-4 mb-12">
          <div className="relative" style={{ width: '100%' }}>
            <Input
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10 h-12 text-lg"
              style={{ width: '100%', maxWidth: '600px' }}
            />
            {searchQuery && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0 hover:bg-muted"
              >
                ✕
              </Button>
            )}
          </div>
          <CategoryDropdown
            categories={categories}
            value={selectedCategory}
            onValueChange={setSelectedCategory}
            className="md:w-48 h-12"
          />
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filteredProducts.map(product => (
            <Card key={product.id} className="hover:shadow-xl transition-all duration-300 border-0 shadow-md hover:-translate-y-1 group">
              <CardHeader className="p-0 overflow-hidden rounded-t-lg">
                <CloudImage
                  src={product.images && product.images.length > 0 ? product.images[0] : ''}
                  alt={`${product.name} product showcase with detailed view and premium quality`}
                  width={400}
                  height={192}
                  className="w-full h-48 object-cover transition-transform duration-500 ease-in-out group-hover:scale-110"
                />
              </CardHeader>
              <CardContent className="p-5">
                <div className="flex justify-between items-start mb-3">
                  <CardTitle className="text-lg font-semibold">{product.name}</CardTitle>
                  <span className="text-sm bg-primary/10 text-primary px-2 py-1 rounded-full">
                    {product.category}
                  </span>
                </div>
                <CardDescription className="mb-4 text-sm leading-relaxed">{product.description}</CardDescription>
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
                    className={`transition-colors duration-200 ${isInWishlist(product.id) ? 'text-red-500 hover:text-red-600' : 'text-gray-500 hover:text-red-500'}`}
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
        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">No products found matching your search criteria.</p>
            <Button variant="outline" onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }} className="mt-4">
              Clear Filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default StoreView;
