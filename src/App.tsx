import React, { useState } from 'react';
import { Product, Review, ViewType } from './types';

import { useWishlist } from './hooks/useWishlist';
import { useProducts } from './hooks/useProducts';
import { useOrders } from './hooks/useOrders';
import { useAllReviews } from './hooks/useAllReviews';
import StoreView from './components/StoreView';

import AdminView from './components/AdminView';
import ProductDetailView from './components/ProductDetailView';
import WishlistView from './components/WishlistView';

const EbeyzonApp: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewType>('store');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Use custom hooks
  const { wishlist, addToWishlist, isInWishlist } = useWishlist();
  const { products, addProduct, updateProduct, deleteProduct } = useProducts();
  const { orders } = useOrders();
  const { reviews: allReviews, updateReviewStatus, addReview: addReviewHook } = useAllReviews();

  // Transform flat reviews array into object mapping productId to Review[]
  const reviews = React.useMemo(() => {
    const grouped: {[productId: string]: Review[]} = {};
    allReviews.forEach(review => {
      if (!grouped[review.productId]) {
        grouped[review.productId] = [];
      }
      grouped[review.productId].push(review);
    });
    return grouped;
  }, [allReviews]);

  // Dummy function since cart is removed
  const getCartItemsCount = () => 0;

  // Compute categories dynamically from products
  const categories = React.useMemo(() => {
    const uniqueCategories = Array.from(new Set(products.map(p => p.category)));
    uniqueCategories.sort();
    return uniqueCategories;
  }, [products]);

  const addReview = (productId: string, rating: number, comment: string, author: string) => {
    addReviewHook(productId, rating, comment, author).catch(() => {
      // handle error if needed
    });
  };

  const approveReview = (productId: string, reviewIndex: number) => {
    const reviewToApprove = reviews[productId]?.[reviewIndex];
    if (!reviewToApprove) return;
    updateReviewStatus(reviewToApprove.id, 'approved').catch(() => {
      // handle error if needed
    });
  };

  const rejectReview = (productId: string, reviewIndex: number) => {
    const reviewToReject = reviews[productId]?.[reviewIndex];
    if (!reviewToReject) return;
    updateReviewStatus(reviewToReject.id, 'rejected').catch(() => {
      // handle error if needed
    });
  };

  const getAverageRating = (productId: string) => {
    const productReviews = reviews[productId] || [];
    if (productReviews.length === 0) return 0;
    const sum = productReviews.reduce((acc, review) => acc + review.rating, 0);
    return sum / productReviews.length;
  };

  const viewProduct = (product: Product) => {
    setSelectedProduct(product);
    setCurrentView('product');
  };

  const handleAdminLogin = () => {
    if (adminPassword === 'admin123') {
      setIsAdminAuthenticated(true);
      setCurrentView('admin');
    } else {
      alert('Invalid password');
    }
  };

  // Main render based on current view
  switch (currentView) {
    case 'admin':
      return <AdminView
        setCurrentView={setCurrentView}
        wishlistLength={wishlist.length}
        isAdminAuthenticated={isAdminAuthenticated}
        setIsAdminAuthenticated={setIsAdminAuthenticated}
        adminPassword={adminPassword}
        setAdminPassword={setAdminPassword}
        handleAdminLogin={handleAdminLogin}
        products={products}
        addProduct={addProduct}
        updateProduct={updateProduct}
        deleteProduct={deleteProduct}
        orders={orders}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        categories={categories}
        reviews={reviews}
        approveReview={approveReview}
        rejectReview={rejectReview}
      />;
    case 'product':
      return <ProductDetailView
        setCurrentView={setCurrentView}
        getCartItemsCount={getCartItemsCount}
        wishlistLength={wishlist.length}
        selectedProduct={selectedProduct}
        setSelectedProduct={setSelectedProduct}
        products={products}
        addToWishlist={addToWishlist}
        isInWishlist={isInWishlist}
        reviews={reviews}
        addReview={addReview}
        getAverageRating={getAverageRating}
      />;
    case 'wishlist':
      return <WishlistView
        setCurrentView={setCurrentView}
        getCartItemsCount={getCartItemsCount}
        wishlist={wishlist}
        products={products}
        viewProduct={viewProduct}
        addToWishlist={addToWishlist}
        isInWishlist={isInWishlist}
        getAverageRating={getAverageRating}
        reviews={reviews}
      />;
    default:
      return <StoreView
        setCurrentView={setCurrentView}
        getCartItemsCount={getCartItemsCount}
        wishlist={wishlist}
        products={products}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        viewProduct={viewProduct}
        addToWishlist={addToWishlist}
        isInWishlist={isInWishlist}
        getAverageRating={getAverageRating}
        reviews={reviews}
      />;
  }
};

export default EbeyzonApp;
