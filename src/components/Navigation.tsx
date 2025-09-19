import React from 'react';
import { Button } from './ui/button';
import { ViewType } from '../types';

interface NavigationProps {
  setCurrentView: (view: ViewType) => void;
  wishlistLength: number;
}

const Navigation: React.FC<NavigationProps> = ({
  setCurrentView,
  wishlistLength,
}) => {
  return (
    <nav className="bg-primary text-primary-foreground shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <h1
              className="text-xl font-bold cursor-pointer"
              onClick={() => setCurrentView('store')}
            >
              Ebeyzon
            </h1>
            <Button
              variant="ghost"
              onClick={() => setCurrentView('store')}
              className="text-primary-foreground hover:bg-primary/80"
            >
              Store
            </Button>
          </div>

          <div className="flex items-center space-x-4">
          {/* Removed Cart Button as per request */}
          {/* <Button
            variant="ghost"
            onClick={() => setCurrentView('cart')}
            className="text-primary-foreground hover:bg-primary/80 relative"
          >
            Cart ({getCartItemsCount()})
          </Button> */}
            <Button
              variant="ghost"
              onClick={() => setCurrentView('wishlist')}
              className="text-primary-foreground hover:bg-primary/80 relative"
            >
              Wishlist ({wishlistLength})
            </Button>
            <Button
              variant="ghost"
              onClick={() => setCurrentView('admin')}
              className="text-primary-foreground hover:bg-primary/80"
            >
              Admin
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
