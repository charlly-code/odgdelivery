import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Image,
  ScrollView,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const ProductDetail = ({ navigation, route }: any) => {
  const { mealId } = route.params || { mealId: 1 };
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState<Set<string>>(new Set(['cheese', 'extra_meat']));

  const product = {
    id: 1,
    name: 'Jumbo Burger',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDapahPbvNBm8WTkwAQOu3dUKBDhQWKtTfCOrR9BoLyu6yjeiYje21Vpx468iNldpnz5xjSZl589jESDipYfWqWKeCk4DOI-VXinaf9x9OljRMES5OmnIqq3YZTpBbqn9N7NsDNKIhhOhSm4lI_6RHq3opBRuFp7NUJGUssb5PjfCe2eCQvvjLo0HJDCE3lb-mrpthwgmfyxaWB8z6KDJmmoCbZQlIGmDf3W7IewDYpRmRSY2o5REZRzd2TRYqQbQosdScRMgjCQmQ',
    calories: 5800,
    rating: 4.8,
    time: '25-35 Min',
    description: 'A juicy beef burger with fresh lettuce, tomato, cheese, and a soft toasted bun.',
    basePrice: 40.90,
    options: [
      {
        id: 'cheese',
        name: 'Add Cheese',
        price: 0.50,
        isSelected: true,
      },
      {
        id: 'extra_salad',
        name: 'Add Extra Shidar',
        price: 0.90,
        isSelected: false,
      },
      {
        id: 'extra_meat',
        name: 'Add Extra Meat',
        price: 2.00,
        isSelected: true,
      },
    ],
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const handleQuantityChange = (change: number) => {
    const newQuantity = quantity + change;
    if (newQuantity >= 1) {
      setQuantity(newQuantity);
    }
  };

  const handleOptionToggle = (optionId: string) => {
    setSelectedOptions(prev => {
      const newOptions = new Set(prev);
      if (newOptions.has(optionId)) {
        newOptions.delete(optionId);
      } else {
        newOptions.add(optionId);
      }
      return newOptions;
    });
  };

  const calculateTotalPrice = () => {
    const basePrice = product.basePrice;
    const optionsPrice = product.options
      .filter(option => selectedOptions.has(option.id))
      .reduce((sum, option) => sum + option.price, 0);
    return (basePrice + optionsPrice) * quantity;
  };

  const handleAddToCart = () => {
    console.log('Added to cart:', {
      productId: product.id,
      quantity,
      selectedOptions: Array.from(selectedOptions),
      totalPrice: calculateTotalPrice(),
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      
      {/* Product Image */}
      <View style={styles.imageContainer}>
        <Image source={{ uri: product.image }} style={styles.productImage} />
        <Pressable style={styles.backButton} onPress={handleBack}>
          <Text style={styles.backIcon}>←</Text>
        </Pressable>
      </View>

      <ScrollView style={styles.content}>
        {/* Product Info */}
        <View style={styles.productInfo}>
          <View style={styles.productHeader}>
            <Text style={styles.productName}>{product.name}</Text>
            <View style={styles.quantityContainer}>
              <Pressable
                style={styles.quantityButton}
                onPress={() => handleQuantityChange(-1)}
              >
                <Text style={styles.quantityButtonText}>-</Text>
              </Pressable>
              <Text style={styles.quantityText}>{quantity}</Text>
              <Pressable
                style={styles.quantityButton}
                onPress={() => handleQuantityChange(1)}
              >
                <Text style={styles.quantityButtonText}>+</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.productStats}>
            <View style={styles.statItem}>
              <Text style={styles.statIcon}>🔥</Text>
              <Text style={styles.statText}>{product.calories} Cal</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statIcon}>⭐</Text>
              <Text style={styles.statText}>{product.rating}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statIcon}>⏱️</Text>
              <Text style={styles.statText}>{product.time}</Text>
            </View>
          </View>

          <View style={styles.descriptionContainer}>
            <Text style={styles.descriptionTitle}>Description</Text>
            <Text style={styles.descriptionText}>
              {product.description}{' '}
              <Text style={styles.readMoreText}>Read More</Text>
            </Text>
          </View>

          <View style={styles.optionsContainer}>
            <Text style={styles.optionsTitle}>Additional options:</Text>
            {product.options.map((option) => (
              <View key={option.id} style={styles.optionItem}>
                <Text style={styles.optionName}>{option.name}</Text>
                <View style={styles.optionRight}>
                  <Text style={styles.optionPrice}>+${option.price.toFixed(2)}</Text>
                  <Pressable
                    style={[
                      styles.optionCheckbox,
                      selectedOptions.has(option.id) && styles.optionCheckboxSelected,
                    ]}
                    onPress={() => handleOptionToggle(option.id)}
                  >
                    {selectedOptions.has(option.id) && (
                      <Text style={styles.checkmark}>✓</Text>
                    )}
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Bottom Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.priceContainer}>
          <Text style={styles.priceLabel}>Total price:</Text>
          <Text style={styles.priceValue}>${calculateTotalPrice().toFixed(2)}</Text>
        </View>
        <Pressable style={styles.addToCartButton} onPress={handleAddToCart}>
          <Text style={styles.addToCartText}>Add to cart</Text>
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
  imageContainer: {
    position: 'relative',
    height: 200,
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  backButton: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    borderRadius: 8,
    padding: 8,
    backdropFilter: 'blur(10px)',
  },
  backIcon: {
    fontSize: 20,
    color: '#111827',
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
  },
  productInfo: {
    padding: 24,
  },
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  productName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    flex: 1,
    fontFamily: 'Poppins',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  quantityButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  quantityButtonText: {
    fontSize: 18,
    color: '#F97316',
    fontWeight: 'bold',
  },
  quantityText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginHorizontal: 12,
  },
  productStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statIcon: {
    fontSize: 16,
  },
  statText: {
    fontSize: 14,
    color: '#6B7280',
  },
  descriptionContainer: {
    marginBottom: 24,
  },
  descriptionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  descriptionText: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  readMoreText: {
    color: '#F97316',
    fontWeight: '500',
  },
  optionsContainer: {
    marginBottom: 24,
  },
  optionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  optionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  optionName: {
    fontSize: 14,
    color: '#111827',
    flex: 1,
  },
  optionRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  optionPrice: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  optionCheckbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionCheckboxSelected: {
    borderColor: '#F97316',
    backgroundColor: '#F97316',
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  bottomBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  priceContainer: {
    flex: 1,
  },
  priceLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  priceValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  addToCartButton: {
    backgroundColor: '#F97316',
    borderRadius: 8,
    paddingHorizontal: 32,
    paddingVertical: 12,
  },
  addToCartText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ProductDetail;
