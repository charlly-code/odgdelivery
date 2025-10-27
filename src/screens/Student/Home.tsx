import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  Image,
  ScrollView,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

type Vendor = { id: number; name: string; description?: string; image_url?: string; category?: string };
type MenuItem = { id: number; name: string; description?: string; price_cents: number; image_url?: string; vendor_id: number };
type Category = { name: string; vendorCount: number; icon?: string };

const Home = ({ navigation }: any) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user, token } = useAuth();
  const { addItem } = useCart();
  const [addedToCart, setAddedToCart] = useState<number | null>(null);
  const [favoritedItems, setFavoritedItems] = useState<Set<number>>(new Set());

  // Fetch data from backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch vendors
        const vendorsData = await apiRequest('/vendors') as Vendor[];
        setVendors(vendorsData);
        
        // Extract unique categories from vendors
        const categoryMap = new Map<string, number>();
        vendorsData.forEach(vendor => {
          if (vendor.category) {
            categoryMap.set(vendor.category, (categoryMap.get(vendor.category) || 0) + 1);
          }
        });
        
        const categoriesData: Category[] = Array.from(categoryMap.entries()).map(([name, vendorCount]) => ({
          name,
          vendorCount,
        })).slice(0, 4); // Show first 4 categories
        setCategories(categoriesData);
        
        // Fetch popular meals (menu items) from first few vendors
        const popularMealsData: MenuItem[] = [];
        for (let i = 0; i < Math.min(3, vendorsData.length); i++) {
          try {
            const vendorMenu = await apiRequest(`/vendors/${vendorsData[i].id}/menu`) as MenuItem[];
            const itemsWithVendorId = vendorMenu.map(item => ({ ...item, vendor_id: vendorsData[i].id }));
            popularMealsData.push(...itemsWithVendorId.slice(0, 3)); // Get first 3 items from each vendor
            if (popularMealsData.length >= 6) break; // Max 6 popular meals
          } catch (err) {
            console.error(`Failed to fetch menu for vendor ${vendorsData[i].id}:`, err);
          }
        }
        setMenuItems(popularMealsData);
        
      } catch (err: any) {
        console.error('Error fetching home data:', err);
        setError(err?.message || 'Failed to load data');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  const handleCategoryPress = (categoryName: string) => {
    navigation.navigate('Categories');
  };

  const handleMealPress = (mealId: number, vendorId: number) => {
    navigation.navigate('ProductDetail', { mealId, vendorId });
  };

  const handleAddToCart = (meal: MenuItem) => {
    try {
      addItem(meal.vendor_id, {
        menuItemId: meal.id,
        name: meal.name,
        unitPriceCents: meal.price_cents
      }, 1);
      setAddedToCart(meal.id);
      setTimeout(() => setAddedToCart(null), 2000); // Reset after 2 seconds
    } catch (error) {
      console.error('Failed to add to cart:', error);
    }
  };

  const handleToggleFavorite = async (meal: MenuItem) => {
    if (!token) return;
    
    try {
      // Check if already favorited
      const checkResponse = await apiRequest(`/favorites/menu-items/${meal.id}/check`, {
        headers: { Authorization: `Bearer ${token}` }
      }) as { favorited: boolean };
      
      if (checkResponse.favorited) {
        // Remove from favorites
        await apiRequest(`/favorites/menu-items/${meal.id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        // Add to favorites
        await apiRequest(`/favorites/menu-items/${meal.id}`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      
      // Update local state
      setFavoritedItems(prev => {
        const newSet = new Set(prev);
        if (checkResponse.favorited) {
          newSet.delete(meal.id);
        } else {
          newSet.add(meal.id);
        }
        return newSet;
      });
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
    }
  };

  // Fetch favorite status on mount
  useEffect(() => {
    const fetchFavoriteStatus = async () => {
      if (!token || menuItems.length === 0) return;
      
      try {
        const statuses = await Promise.all(
          menuItems.map(async (meal) => {
            const response = await apiRequest(`/favorites/menu-items/${meal.id}/check`, {
              headers: { Authorization: `Bearer ${token}` }
            }) as { favorited: boolean };
            return { id: meal.id, favorited: response.favorited };
          })
        );
        
        const favoritedSet = new Set(statuses.filter(s => s.favorited).map(s => s.id));
        setFavoritedItems(favoritedSet);
      } catch (error) {
        console.error('Failed to fetch favorite statuses:', error);
      }
    };
    
    if (menuItems.length > 0 && token) {
      fetchFavoriteStatus();
    }
  }, [menuItems, token]);

  // Render loading state
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#F97316" />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const handleRetry = () => {
    setError(null);
    setLoading(true);
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch vendors
        const vendorsData = await apiRequest('/vendors') as Vendor[];
        setVendors(vendorsData);
        
        // Extract unique categories from vendors
        const categoryMap = new Map<string, number>();
        vendorsData.forEach(vendor => {
          if (vendor.category) {
            categoryMap.set(vendor.category, (categoryMap.get(vendor.category) || 0) + 1);
          }
        });
        
        const categoriesData: Category[] = Array.from(categoryMap.entries()).map(([name, vendorCount]) => ({
          name,
          vendorCount,
        })).slice(0, 4);
        setCategories(categoriesData);
        
        // Fetch popular meals
        const popularMealsData: MenuItem[] = [];
        for (let i = 0; i < Math.min(3, vendorsData.length); i++) {
          try {
            const vendorMenu = await apiRequest(`/vendors/${vendorsData[i].id}/menu`) as MenuItem[];
            const itemsWithVendorId = vendorMenu.map(item => ({ ...item, vendor_id: vendorsData[i].id }));
            popularMealsData.push(...itemsWithVendorId.slice(0, 3));
            if (popularMealsData.length >= 6) break;
          } catch (err) {
            console.error(`Failed to fetch menu for vendor ${vendorsData[i].id}:`, err);
          }
        }
        setMenuItems(popularMealsData);
        
      } catch (err: any) {
        console.error('Error fetching home data:', err);
        setError(err?.message || 'Failed to load data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  };

  // Render error state
  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Error: {error}</Text>
          <Pressable style={styles.retryButton} onPress={handleRetry}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.searchContainer}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search"
              placeholderTextColor="#9CA3AF"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
          <Pressable style={styles.filterButton}>
            <Text style={styles.filterIcon}>⚙️</Text>
          </Pressable>
        </View>

        {/* Greeting */}
        <View style={styles.greetingContainer}>
          <Text style={styles.greetingText}>Hello {user?.name || 'Guest'}</Text>
          <Text style={styles.greetingTitle}>What meal Do You Want?</Text>
        </View>

        {/* Promotion Banner */}
        <View style={styles.promotionContainer}>
          <Image
            source={{
              uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBoOLF_ya8FO-hfuXXqp_v4TW6vNisxS8zx3heWCWJypqSblsvjErDLrlL49UzdyNyMROCm8z4JIUaeo1UQ3yreIr4WgmnUOy56WkSQh2ejW-enfhIDH10NIsX5Zqi5rTAaPhj_yq5XJZTkh4ra2nfdSm6QzO8cJGS4Uge6-6-LN8ek73NGxhip_YIZhfi-06tM9fDu2eSRTtg48gg_Z79PvDF1baLyzHEtbwxJKbLBcpxIFS6SUQSjQzVRJGXoMBFZt1aulSg9SN0'
            }}
            style={styles.promotionImage}
          />
          <View style={styles.promotionContent}>
            <Text style={styles.promotionTitle}>Our Best Seller!</Text>
            <Text style={styles.promotionDescription}>
              Used by thousands, now it's your turn!
            </Text>
            <Pressable style={styles.promotionButton}>
              <Text style={styles.promotionButtonText}>Order now</Text>
            </Pressable>
          </View>
          <View style={styles.promotionDots}>
            <View style={[styles.dot, styles.activeDot]} />
            <View style={styles.dot} />
            <View style={styles.dot} />
          </View>
        </View>

        {/* Categories */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Categories</Text>
          <Pressable onPress={() => navigation.navigate('Categories')}>
            <Text style={styles.seeMoreText}>See more</Text>
          </Pressable>
        </View>

        <View style={styles.categoriesContainer}>
          {categories.map((category, index) => (
            <Pressable
              key={category.name}
              style={styles.categoryItem}
              onPress={() => handleCategoryPress(category.name)}
            >
              <View
                style={[
                  styles.categoryIcon,
                  index === 0 && styles.selectedCategoryIcon,
                ]}
              >
                <Text style={styles.categoryIconText}>
                  {category.name.substring(0, 2).toUpperCase()}
                </Text>
              </View>
              <Text
                style={[
                  styles.categoryText,
                  index === 0 && styles.selectedCategoryText,
                ]}
              >
                {category.name}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Popular Meals */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Popular Meals</Text>
          <Pressable onPress={() => navigation.navigate('Vendors')}>
            <Text style={styles.seeMoreText}>See more</Text>
          </Pressable>
        </View>

        <View style={styles.mealsContainer}>
          {menuItems.map((meal) => (
            <View key={meal.id} style={styles.mealItem}>
              <Image 
                source={{ uri: meal.image_url || 'https://via.placeholder.com/80' }} 
                style={styles.mealImage} 
              />
              <View style={styles.mealContent}>
                <View style={styles.mealHeader}>
                  <Text style={styles.mealName}>{meal.name}</Text>
                <Pressable onPress={() => handleToggleFavorite(meal)}>
                  <Text style={styles.favoriteIcon}>
                    {favoritedItems.has(meal.id) ? '❤️' : '🤍'}
                  </Text>
                </Pressable>
                </View>
                <Text style={styles.mealDescription}>{meal.description || 'Delicious meal'}</Text>
                <View style={styles.mealInfo}>
                  <Text style={styles.priceText}>{(meal.price_cents / 100).toFixed(0)} C</Text>
                </View>
              </View>
              <Pressable
                style={[styles.addButton, addedToCart === meal.id && styles.addButtonAdded]}
                onPress={() => handleAddToCart(meal)}
              >
                <Text style={styles.addButtonText}>
                  {addedToCart === meal.id ? '✓' : '+'}
                </Text>
              </Pressable>
            </View>
          ))}
        </View>

        {menuItems.length === 0 && !loading && (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No meals available at the moment</Text>
          </View>
        )}
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNavigation}>
        <Pressable style={styles.navItem}>
          <Text style={[styles.navIcon, styles.activeNavIcon]}>🏠</Text>
          <Text style={[styles.navText, styles.activeNavText]}>Home</Text>
        </Pressable>
        <Pressable style={styles.navItem} onPress={() => navigation.navigate('Categories')}>
          <Text style={styles.navIcon}>📱</Text>
          <Text style={styles.navText}>Categories</Text>
        </Pressable>
        <Pressable style={styles.navItem} onPress={() => navigation.navigate('Cart')}>
          <Text style={styles.navIcon}>🛒</Text>
          <Text style={styles.navText}>My Cart</Text>
        </Pressable>
        <Pressable style={styles.navItem} onPress={() => navigation.navigate('Profile')}>
          <Text style={styles.navIcon}>👤</Text>
          <Text style={styles.navText}>Profile</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6B7280',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorText: {
    fontSize: 16,
    color: '#EF4444',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#F97316',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyContainer: {
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    gap: 12,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  searchIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
  },
  filterButton: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 8,
  },
  filterIcon: {
    fontSize: 20,
  },
  greetingContainer: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  greetingText: {
    fontSize: 16,
    color: '#6B7280',
  },
  greetingTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    fontFamily: 'Poppins',
  },
  promotionContainer: {
    backgroundColor: '#F97316',
    borderRadius: 12,
    marginHorizontal: 24,
    marginBottom: 24,
    padding: 16,
    position: وذلك,
    overflow: 'hidden',
  },
  promotionImage: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: '50%',
    height: '100%',
  },
  promotionContent: {
    marginLeft: '50%',
    рост,
  },
  promotionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  promotionDescription: {
    fontSize: 14,
    color: '#FFFFFF',
    marginBottom: 8,
  },
  promotionButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignSelf: 'flex-start',
  },
  promotionButtonText: {
    color: '#F97316',
    fontSize: 14,
    fontWeight: '600',
  },
  promotionDots: {
    position: 'absolute',
    bottom: 8,
    left: '50%',
    transform: [{ translateX: -12 }],
    flexDirection: 'row',
    gap: 4,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  activeDot: {
    width: 16,
    backgroundColor: '#FFFFFF',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  seeMoreText: {
    fontSize: 14,
    color: '#F97316',
  },
  categoriesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  categoryItem: {
    alignItems: 'center',
    flex: 1,
  },
  categoryIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  selectedCategoryIcon: {
    backgroundColor: 'rgba(249, 115, 22, 0.2)',
  },
  categoryIconImage: {
    width: 40,
    height: 40,
  },
  categoryIconText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F97316',
  },
  categoryText: {
    fontSize: 14,
    color: '#111827',
  },
  selectedCategoryText: {
    color: '#F97316',
  },
  mealsContainer: {
    paddingHorizontal: 24,
    marginBottom: 100,
  },
  mealItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  mealImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  mealContent: {
    flex: 1,
    marginLeft: 16,
  },
  mealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  mealName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  favoriteIcon: {
    fontSize: 18,
  },
  mealDescription: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  mealInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  ratingText: {
    fontSize: 12,
    color: '#6B7280',
  },
  separator: {
    fontSize: 12,
    color: '#D1D5DB',
    marginHorizontal: 8,
  },
  priceText: {
    fontSize: 12,
    color: '#6B7280',
  },
  addButton: {
    backgroundColor: '#F97316',
    borderRadius: 20,
    padding: 8,
    marginLeft: 16,
  },
  addButtonAdded: {
    backgroundColor: '#10B981',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  bottomNavigation: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
  },
  navItem: {
    alignItems: 'center',
  },
  navIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  activeNavIcon: {
    color: '#F97316',
  },
  navText: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  activeNavText: {
    color: '#F97316',
    fontWeight: '500',
  },
});

export default Home;
