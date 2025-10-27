import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Image, ScrollView, ActivityIndicator } from 'react-native';
import AppShell from '../../components/AppShell';
import { apiRequest } from '../../api/client';

type Vendor = { id: number; name: string; description?: string; image_url?: string; category?: string };
type Category = { name: string; vendorCount: number; image?: string };

const Categories = ({ navigation }: any) => {
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch vendors to extract categories
        const vendorsData = await apiRequest('/vendors') as Vendor[];
        
        // Extract unique categories from vendors
        const categoryMap = new Map<string, { vendorCount: number; image?: string }>();
        vendorsData.forEach(vendor => {
          if (vendor.category) {
            const existing = categoryMap.get(vendor.category) || { vendorCount: 0 };
            categoryMap.set(vendor.category, {
              vendorCount: existing.vendorCount + 1,
              image: vendor.image_url || existing.image,
            });
          }
        });
        
        const categoriesData: Category[] = Array.from(categoryMap.entries()).map(([name, data]) => ({
          name,
          vendorCount: data.vendorCount,
          image: data.image,
        }));
        
        setCategories(categoriesData);
      } catch (err: any) {
        console.error('Error fetching categories:', err);
        setError(err?.message || 'Failed to load categories');
      } finally {
        setLoading(false);
      }
    };
    
    fetchCategories();
  }, []);

  const handleCategoryPress = (categoryName: string) => {
    navigation.navigate('StudentStack', { screen: 'CategoryDetail', params: { name: categoryName } });
  };

  const handleToggleFavorite = (categoryName: string) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(categoryName)) {
        newFavorites.delete(categoryName);
      } else {
        newFavorites.add(categoryName);
      }
      return newFavorites;
    });
  };

  return (
    <AppShell
      title="Categories"
      onBackPress={() => navigation.goBack()}
      showBack
      onHome={() => navigation.navigate('StudentStack', { screen: 'HomeTab' })}
      onVendors={() => {}}
      onOrders={() => navigation.navigate('StudentStack', { screen: 'OrdersTab' })}
      onFavorites={() => navigation.navigate('StudentStack', { screen: 'FavoritesTab' })}
      onProfile={() => navigation.navigate('Profile')}
      onNotifications={() => navigation.navigate('Notifications')}
    >
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#F97316" />
          <Text style={styles.loadingText}>Loading categories...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Error: {error}</Text>
        </View>
      ) : (
        <ScrollView style={styles.scrollView}>
          <View style={styles.categoriesGrid}>
            {categories.map((category) => (
              <View key={category.name} style={styles.categoryCard}>
                <Pressable style={styles.favoriteButton} onPress={() => handleToggleFavorite(category.name)}>
                  <Text style={styles.favoriteIcon}>{favorites.has(category.name) ? '❤️' : '🤍'}</Text>
                </Pressable>
                {category.image ? (
                  <Image source={{ uri: category.image }} style={styles.categoryImage} />
                ) : (
                  <View style={styles.categoryImagePlaceholder}>
                    <Text style={styles.categoryImageText}>{category.name.substring(0, 2).toUpperCase()}</Text>
                  </View>
                )}
                <View style={styles.categoryInfo}>
                  <Text style={styles.categoryName}>{category.name}</Text>
                  <Text style={styles.categoryCount}>{category.vendorCount} {category.vendorCount === 1 ? 'vendor' : 'vendors'}</Text>
                </View>
                <Pressable style={styles.arrowButton} onPress={() => handleCategoryPress(category.name)}>
                  <Text style={styles.arrowIcon}>→</Text>
                </Pressable>
              </View>
            ))}
          </View>
          
          {categories.length === 0 && (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No categories available</Text>
            </View>
          )}
        </ScrollView>
      )}
    </AppShell>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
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
  },
  emptyContainer: {
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 24,
    gap: 16,
    marginBottom: 100,
  },
  categoryCard: {
    width: '47%',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    position: 'relative',
  },
  favoriteButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 1,
  },
  favoriteIcon: {
    fontSize: 18,
  },
  categoryImage: {
    width: 96,
    height: 96,
    alignSelf: 'center',
    marginBottom: 8,
    borderRadius: 8,
  },
  categoryImagePlaceholder: {
    width: 96,
    height: 96,
    alignSelf: 'center',
    marginBottom: 8,
    borderRadius: 8,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryImageText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  categoryInfo: {
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  categoryCount: {
    fontSize: 12,
    color: '#6B7280',
  },
  arrowButton: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: '#F97316',
    borderRadius: 12,
    padding: 4,
  },
  arrowIcon: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
});

export default Categories;
