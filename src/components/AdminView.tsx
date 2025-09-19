import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from './ui/select';
import { Product, Order, ViewType, Review } from '../types';
import { useInquiries, Inquiry } from '../hooks/useInquiries';
import Navigation from './Navigation';

interface AdminViewProps {
  setCurrentView: (view: ViewType) => void;
  wishlistLength: number;
  isAdminAuthenticated: boolean;
  setIsAdminAuthenticated: (auth: boolean) => void;
  adminPassword: string;
  setAdminPassword: (pass: string) => void;
  handleAdminLogin: () => void;
  products: Product[];
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, product: Omit<Product, 'id'>) => void;
  deleteProduct: (id: string) => void;
  orders: Order[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  categories: string[];
  reviews: {[productId: string]: Review[]};
  approveReview: (productId: string, reviewIndex: number) => void;
  rejectReview: (productId: string, reviewIndex: number) => void;
}

const AdminView: React.FC<AdminViewProps> = ({
  setCurrentView,
  wishlistLength,
  isAdminAuthenticated,
  setIsAdminAuthenticated,
  adminPassword,
  setAdminPassword,
  handleAdminLogin,
  products,
  addProduct,
  updateProduct,
  deleteProduct,
  orders,
  searchQuery,
  setSearchQuery,
  categories,
  reviews,
  approveReview,
  rejectReview,
}) => {
  const [newProduct, setNewProduct] = useState({
    name: '',
    category: '',
    price: 0,
    description: '',
    images: [''],
    stock: 0,
    featured: false
  });
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [adminSection, setAdminSection] = useState<'products' | 'orders' | 'inquiries' | 'reviews'>('products');

  // Fix unintentional type comparison errors by casting adminSection to any when comparing with 'inquiries' and 'reviews'

  // Use inquiries hook
  const { inquiries, updateInquiryStatus, deleteInquiry } = useInquiries();

  if (!isAdminAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation
          setCurrentView={setCurrentView}
          wishlistLength={wishlistLength}
        />
        <div className="max-w-md mx-auto px-4 py-16">
          <Card>
            <CardHeader>
              <CardTitle>Admin Login</CardTitle>
              <CardDescription>Enter password to access admin panel</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Input
                  type="password"
                  placeholder="Password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                />
                <Button onClick={handleAdminLogin} className="w-full">
                  Login
                </Button>
                <p className="text-sm text-muted-foreground text-center">
                  Demo password: admin123
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Render inquiries section
  if (adminSection === 'inquiries') {
    return (
      <div className="min-h-screen bg-background">
        <Navigation
          setCurrentView={setCurrentView}
          wishlistLength={wishlistLength}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold">Inquiries</h2>
            <div className="flex space-x-2">
              <Button
                variant="outline"
                onClick={() => setAdminSection('products')}
              >
                Back to Products
              </Button>
            </div>
          </div>
          {inquiries.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No inquiries yet</p>
          ) : (
            <div className="space-y-4">
              {inquiries.map((inquiry: Inquiry) => (
                <Card key={inquiry.id} className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h3 className="font-semibold">Inquiry for {inquiry.productName}</h3>
                      <p className="text-sm text-muted-foreground">Date: {new Date(inquiry.date).toLocaleDateString()}</p>
                      <p className="text-sm">Customer: {inquiry.customerName}</p>
                      <p className="text-sm">Email: {inquiry.email}</p>
                      <p className="text-sm">Phone: {inquiry.phone || 'N/A'}</p>
                      <p className="text-sm">Quantity: {inquiry.quantity}</p>
                      <p className="text-sm">Message: {inquiry.message || 'N/A'}</p>
                      <p className="text-sm">Status: <span className="capitalize font-medium">{inquiry.status}</span></p>
                    </div>
                    <div className="flex flex-col space-y-2">
                      <Button
                        size="sm"
                        variant="default"
                        onClick={() => updateInquiryStatus(inquiry.id, 'responded')}
                        disabled={inquiry.status === 'responded'}
                      >
                        Mark Responded
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => deleteInquiry(inquiry.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Render reviews section
  if (adminSection === 'reviews') {
    const allReviews = Object.entries(reviews).flatMap(([productId, productReviews]) =>
      productReviews.map((review, index) => ({ productId, review, index }))
    );

    return (
      <div className="min-h-screen bg-background">
        <Navigation
          setCurrentView={setCurrentView}
          wishlistLength={wishlistLength}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold">Review Moderation</h2>
            <div className="flex space-x-2">
              <Button
                variant="outline"
                onClick={() => setAdminSection('products')}
              >
                Back to Products
              </Button>
            </div>
          </div>
          {allReviews.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No reviews yet</p>
          ) : (
            <div className="space-y-4">
              {allReviews.map(({ productId, review, index }) => {
                const product = products.find(p => p.id === productId);
                return (
                  <Card key={`${productId}-${index}`} className="p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h3 className="font-semibold">Review for {product?.name || 'Unknown Product'}</h3>
                        <p className="text-sm text-muted-foreground">Author: {review.author}</p>
                        <p className="text-sm">Rating: {review.rating} stars</p>
                        <p className="text-sm">Comment: {review.comment}</p>
                        <p className="text-sm">Status: <span className={`capitalize font-medium ${review.status === 'approved' ? 'text-green-600' : review.status === 'rejected' ? 'text-red-600' : 'text-yellow-600'}`}>{review.status}</span></p>
                      </div>
                      <div className="flex flex-col space-y-2">
                        {review.status === 'pending' && (
                          <>
                            <Button
                              size="sm"
                              variant="default"
                              onClick={() => approveReview(productId, index)}
                            >
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => rejectReview(productId, index)}
                            >
                              Reject
                            </Button>
                          </>
                        )}
                        {review.status === 'approved' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => rejectReview(productId, index)}
                          >
                            Reject
                          </Button>
                        )}
                        {review.status === 'rejected' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => approveReview(productId, index)}
                          >
                            Approve
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    addProduct(newProduct);
    setNewProduct({
      name: '',
      category: '',
      price: 0,
      description: '',
      images: [''],
      stock: 0,
      featured: false
    });
  };

  const handleEditProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProduct) {
      updateProduct(editingProduct.id, {
        name: editingProduct.name,
        category: editingProduct.category,
        price: editingProduct.price,
        description: editingProduct.description,
        images: editingProduct.images,
        stock: editingProduct.stock,
        featured: editingProduct.featured
      });
      setEditingProduct(null);
    }
  };



  return (
    <div className="min-h-screen bg-background">
      <Navigation
        setCurrentView={setCurrentView}
        wishlistLength={wishlistLength}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold">Admin Panel</h2>
          <div className="flex space-x-2">
            <Button
              variant={adminSection === 'products' ? 'default' : 'outline'}
              onClick={() => setAdminSection('products')}
            >
              Products
            </Button>
            <Button
              variant={adminSection === 'orders' ? 'default' : 'outline'}
              onClick={() => setAdminSection('orders')}
            >
              Orders
            </Button>
            <Button
              variant={(adminSection as any) === 'inquiries' ? 'default' : 'outline'}
              onClick={() => setAdminSection('inquiries')}
            >
              Inquiries
            </Button>
            <Button
              variant={(adminSection as any) === 'reviews' ? 'default' : 'outline'}
              onClick={() => setAdminSection('reviews')}
            >
              Reviews
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setIsAdminAuthenticated(false);
                setCurrentView('store');
              }}
            >
              Logout
            </Button>
          </div>
        </div>

        {adminSection === 'products' && (
          <>
            {/* Admin Product Search */}
            <div className="mb-6">
              <Input
                placeholder="Search products in admin..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="max-w-md"
              />
            </div>

            {/* Add/Edit Product Form */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>
                  {editingProduct ? 'Edit Product' : 'Add New Product'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={editingProduct ? handleEditProduct : handleAddProduct} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="productName">Product Name</Label>
                    <Input
                      id="productName"
                      value={editingProduct ? editingProduct.name : newProduct.name}
                      onChange={(e) => {
                        if (editingProduct) {
                          setEditingProduct({ ...editingProduct, name: e.target.value });
                        } else {
                          setNewProduct({ ...newProduct, name: e.target.value });
                        }
                      }}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Select
                      value={editingProduct ? editingProduct.category : newProduct.category}
                      onValueChange={(value) => {
                        if (editingProduct) {
                          setEditingProduct({ ...editingProduct, category: value });
                        } else {
                          setNewProduct({ ...newProduct, category: value });
                        }
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(category => (
                          <SelectItem key={category} value={category}>{category}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="price">Price</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      value={editingProduct ? editingProduct.price : newProduct.price}
                      onChange={(e) => {
                        if (editingProduct) {
                          setEditingProduct({ ...editingProduct, price: parseFloat(e.target.value) });
                        } else {
                          setNewProduct({ ...newProduct, price: parseFloat(e.target.value) });
                        }
                      }}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="stock">Stock</Label>
                    <Input
                      id="stock"
                      type="number"
                      value={editingProduct ? editingProduct.stock : newProduct.stock}
                      onChange={(e) => {
                        if (editingProduct) {
                          setEditingProduct({ ...editingProduct, stock: parseInt(e.target.value) });
                        } else {
                          setNewProduct({ ...newProduct, stock: parseInt(e.target.value) });
                        }
                      }}
                      required
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={editingProduct ? editingProduct.description : newProduct.description}
                      onChange={(e) => {
                        if (editingProduct) {
                          setEditingProduct({ ...editingProduct, description: e.target.value });
                        } else {
                          setNewProduct({ ...newProduct, description: e.target.value });
                        }
                      }}
                      required
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label>Image URLs</Label>
                    {(editingProduct ? editingProduct.images : newProduct.images).map((image, index) => (
                      <div key={index} className="flex space-x-2 mb-2">
                        <Input
                          value={image}
                          onChange={(e) => {
                            const newImages = [...(editingProduct ? editingProduct.images : newProduct.images)];
                            newImages[index] = e.target.value;
                            if (editingProduct) {
                              setEditingProduct({ ...editingProduct, images: newImages });
                            } else {
                              setNewProduct({ ...newProduct, images: newImages });
                            }
                          }}
                          placeholder="Image URL"
                          required={index === 0}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const newImages = [...(editingProduct ? editingProduct.images : newProduct.images)];
                            newImages.splice(index, 1);
                            if (editingProduct) {
                              setEditingProduct({ ...editingProduct, images: newImages });
                            } else {
                              setNewProduct({ ...newProduct, images: newImages });
                            }
                          }}
                          disabled={(editingProduct ? editingProduct.images : newProduct.images).length === 1}
                        >
                          Remove
                        </Button>
                      </div>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        const newImages = [...(editingProduct ? editingProduct.images : newProduct.images), ''];
                        if (editingProduct) {
                          setEditingProduct({ ...editingProduct, images: newImages });
                        } else {
                          setNewProduct({ ...newProduct, images: newImages });
                        }
                      }}
                    >
                      Add Image
                    </Button>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="featured"
                      checked={editingProduct ? editingProduct.featured : newProduct.featured}
                      onChange={(e) => {
                        if (editingProduct) {
                          setEditingProduct({ ...editingProduct, featured: e.target.checked });
                        } else {
                          setNewProduct({ ...newProduct, featured: e.target.checked });
                        }
                      }}
                      className="rounded"
                    />
                    <Label htmlFor="featured">Featured Product</Label>
                  </div>
                  <div className="flex space-x-2">
                    <Button type="submit">
                      {editingProduct ? 'Update Product' : 'Add Product'}
                    </Button>
                    {editingProduct && (
                      <Button type="button" variant="outline" onClick={() => setEditingProduct(null)}>
                        Cancel
                      </Button>
                    )}
                  </div>
                </form>
              </CardContent>
            </Card>

            {/* Products List */}
            {/* Admin Analytics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <Card>
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold">{products.length}</div>
                  <p className="text-muted-foreground">Total Products</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold">{orders.length}</div>
                  <p className="text-muted-foreground">Total Orders</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold">
                    ${orders.reduce((sum, order) => sum + order.total, 0).toFixed(2)}
                  </div>
                  <p className="text-muted-foreground">Total Revenue</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold">
                    {products.reduce((sum, product) => sum + product.stock, 0)}
                  </div>
                  <p className="text-muted-foreground">Total Stock</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Products ({products.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {products.filter(product =>
                    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    product.category.toLowerCase().includes(searchQuery.toLowerCase())
                  ).map(product => (
                    <Card key={product.id} className="p-4">
                      <img
                        src={product.images && product.images.length > 0 ? product.images[0] : ''}
                        alt={`Admin view of ${product.name} showing product details and management options`}
                        className="w-full h-32 object-cover rounded mb-2"
                      />
                      <h3 className="font-semibold">{product.name}</h3>
                      <p className="text-sm text-muted-foreground">{product.category}</p>
                      <p className="text-lg font-bold text-primary">${product.price}</p>
                      <p className="text-sm">Stock: {product.stock}</p>
                      {product.featured && (
                        <span className="inline-block bg-accent text-accent-foreground px-2 py-1 rounded text-xs mt-1">
                          Featured
                        </span>
                      )}
                      <div className="flex space-x-2 mt-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setEditingProduct(product)}
                        >
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => deleteProduct(product.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {adminSection === 'orders' && (
          <Card>
            <CardHeader>
              <CardTitle>Orders ({orders.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {orders.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No orders yet</p>
              ) : (
                <div className="space-y-4">
                  {orders.map(order => (
                    <Card key={order.id} className="p-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h3 className="font-semibold">Order #{order.id}</h3>
                          <p className="text-sm text-muted-foreground">Date: {new Date(order.date).toLocaleDateString()}</p>
                          <p className="text-sm">Customer: {order.customerName}</p>
                          <p className="text-sm">Email: {order.email}</p>
                          <p className="text-sm">Phone: {order.phone}</p>
                          <p className="text-sm">Status: <span className="capitalize font-medium">{order.status}</span></p>
                        </div>
                        <div>
                          <p className="font-semibold mb-2">Items:</p>
                          {order.items.map(item => (
                            <p key={item.id} className="text-sm">
                              {item.name} x {item.quantity} = ${(item.price * item.quantity).toFixed(2)}
                            </p>
                          ))}
                          <p className="font-bold mt-2">Total: ${order.total.toFixed(2)}</p>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default AdminView;
