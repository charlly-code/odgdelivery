import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Pressable,
  Dimensions,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface Slide {
  id: number;
  title: string;
  description: string;
  content: React.ReactNode;
}

const WelcomeScreen = ({ navigation }: any) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);

  const foodImages = [
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCr0ClXaiLik7nVv4wDalL8vN4Lwo35f6b-P8bW7dP5g4aqsWRpmwGUk1jPK8oTOkP9ZdbyjBwteOw2OBWB6oYADVFqw86TJCddjl9BOCINhvQMjnVR9pp5R2V38WiICELjOEL6JaETEaNLjG7vyZ_CXs9IhK6-GvzE7f4EE5V-x6x6fUPhp6_UIQvkJ47tEMiNqnKp5qFjcvGmkBUsqI_6D5yGqIKhkM8Y8Jh7n3PBKqw_hsAlD3qve4rgTCaoLX1ODcXxGlMjWcec',
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDhbM4pIlbz-s9wXaZUFNmqOwIr2waPk9uR56yyFSHd97T64PGapTBdiDCxk2MuaDxxBxuyQA6PMqmLCAa37nBz-bu9XPlIfEzNmO96j2hR194_ASS9gri8pkq9-ap4GSIBB3Ww3eB_DbY1CH37ctvMNAp5Ds3EYR4fcl8bWzmFlFIVGUbcnAHyqDCnT0T6JMdaF7naLwlz8CFl6wdOx1r09-clwjw70Bhw0s2fbuNMv9oD5ZD-AWoU0YQJilCE1rWNHIZNaaBlgB8a',
    'https://lh3.googleusercontent.com/aida-public/AB6AXuAXHZ_ddjk79hrWDqGCqHz-0IEuB_LmDaze2ASxSe381X2O3Uuf1BCLrAkXEFuWfTYsLOpc5HlZ40LTYmGbviYiP8ii4RPttqjXbDZMMh2-V-L86L4HNWKQVHtqVZt7oFYsPEmSYA093S7AQbrud5_A4xJki4c-XidkvMCw2PeMBelawQa0hvjwyhZ6i_fPtCoDOFMzrE9apFQ3Colwcm4wnYUi5SzN0IY6-jNKfrtdpCeC4jVYXpl2du1IKT_QzF8Tskawy9ipwUFO',
    'https://lh3.googleusercontent.com/aida-public/AB6AXuC0U3Y4PvOMjEaQ_nXYP_cG4zsx1p2bWDz8mn0RSXvSy5CCZ4jlflH-y5oj7max0YoWwovak5MYmetxIIe3qA4ITiVBKLFye0jW7SKtsgDxOP8hKvBwFpxoNFWvTBAv57rxwO_-t7OCugJee8AL2Ey7wwbUtgkUSLCv40z7Eq3PLN8SIJ37kEgWpzrJgoWd33EKqjsC_pQ5j2uxuaupULf0sjgUVsjlZwq19i0CXoAWTNwEDMmVaL1r-mOvU1Wj1HAqvamUfMazjByu',
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBXff0X72NBZSs3voqJgXVoIpOKgb4R6_x3eF1rfebka_vuXd1mIH_ey1udhXtnG0HvZzdJDtotF6kSIeP8KjbGs02HUC3NgClYGWzDVNgQWoWexRQTwitfX3kEu9dkj7RLM8W4UBXK-QFltFS159ZlyFzcqYSLVNKVYdNiacsZXDVJLPf0RC5OnqXBjHdXmvAwbBgMfEqg1YZJk8J4pm3Jw8udWkFvf1GiLz3ZDiD2ZzyBBV6nv31JIPxDL4--twlpHqCUT2QRdJks',
    'https://lh3.googleusercontent.com/aida-public/AB6AXuC2mkI6dq6GRfKOT1O7muAUWrwr9yG5rHtsxVsw9I2DwpmvVyibelsB7yCbUvtaMleUP9kboRI8hK12cKQFKdy4ZB4a7EagPoR8aDw-RILK-DufyzQdUK61Rfu8fbpq0FPFzD2URtGL7A96GJSGbW_P8YNprV8-hWrzxESv6uCn2pbVwdeXQcK-sZGexSWPPQ_O8OZ7Ua_G2JszxUZq5oNidXG74nUzDfJaBJcg1_qrAAsENFzMWnehwR4XSwhIRtQ6qNbsv_lPwZ8B',
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCnCQZ6TMMDlIlAjzq3BFQOUrJk1AFAjD2nhGYMZFyuW42h0sBImqbfdqKtVvE4VZgt8K1PM70F2apP506awNUAx7Ok61L385q-l1TsOo9zTmV5Hv1mVksY4nMIBxtMlRypyUrS98qalqp5KErkT0LRt6drO-lkzwVxTtd2d0YMe4WF4R3yJaPTUDA9My131SVDej44mUm3ElDazjqo2FF9I7_S-SzNtyVZNeuhJyFJ-UE4SAlyMprY2Wyym9OLieftkzck7_6PdJP1',
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBQA-pwOlO1jmTWtEY6MicwcS-mXY5TxYWu63RyoTGA_MnNFxXowTo0TuIcjO-zHnDGm2jpNztJqF6xnYoMaSi13Kp9Ws41dDyDxFOT1b2FQKL52srTAQMZsTDaXCg_IRQ36baIPaQdZ1uRwHNg0GKQf9d7zDCd_xsM4KdvYiKpnCc5F20gI_5sZsC-AyFGdxLbIgQ-i1u7-g_QQ6PpuiphiTQpD2hwpodaLESDNmJka9LXvY2PZ9-fPWGAt1Xx0BIybXXeJIULk46Q',
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCQqYuUjveEF_d-zWVk1Jzch720jXr9Xo4yemm-1pnD95OduIhCfuypZysDW-4BMl1yTH_1hTI03XI6rTVl7-yTXPd4Pf3nw4PM0R-IOyp5n5EhFNqc4yxPOJ1XhpEnoJ0TuwOyLSEwsNZDyXeZ_6eO1Ksg7ckXyoYhR9Xur8liZ5V8hD6rQKvs5rwoUOv3HC2_wgvLkIksq2aNGv8RrRq9cZfI4rQuSATm_wxd6gDaaToP4jEhjglk2rR_l7qIy-HzVFszEiq47qgl',
  ];

  const deliveryImage = 'https://lh3.googleusercontent.com/aida-public/AB6AXuAGaviHpO2qt_BoxEYsZ92PzZytHYk9MRYhcz1c-pUcAX6CSFDe9AId97N4DNQ3K4sKvuQK2AxAmK2tFqu1M7NBMVXjR7jLm0yj7SMFtcu18Jb9YK81rw0YhVLuO9dfqUNubJVBpGdKhHTEhKrYiCVl4ipFVqFy8_PSbM5bzWbTc9Om8V60fuZcasOxjU4Mtdtql-4odokefAxB8BpozHXk56dieUeXwnEVaokKoPcTki4dK4JLvZTDdFRrgcMbVY9k2d_dDijSDdlo';

  const trackingImage = 'https://lh3.googleusercontent.com/aida-public/AB6AXuBXgeS97AYAs5DbN6aLju2RaQraMZ-no48Qg16Osm1HsRhKAVhMMXDdpwG0QA44ZeKzhakV1sdYYZ3Xga1675SpKbtSiY3rKryrJPs69Vbjzq6To6fGATzMrZhKG0NmvtGDfbkN3KXDz_0CMFO9ZnOpJ_Tyb5XvkScKvT5FHF8GJWibGwSpvhXc_8yi29joGWRBiu1f5Yk9OYFD2UvCJ0lRXNVEw7dPrB_GI9L9xqg3-sBG7gcOs6uwajWAittwYm8VUQDc2vGLUy8s';

  const handleBack = () => {
    if (currentSlide > 0) {
      const prevSlide = currentSlide - 1;
      setCurrentSlide(prevSlide);
      scrollViewRef.current?.scrollTo({
        x: prevSlide * screenWidth,
        animated: true,
      });
    }
  };

  const slides: Slide[] = [
    {
      id: 1,
      title: 'Choose your meal!',
      description: 'Discover delicious meals from your favorite restaurants in just a few taps.',
      content: (
        <View style={styles.foodGrid}>
          {foodImages.map((image, index) => (
            <Image
              key={index}
              source={{ uri: image }}
              style={styles.foodImage}
              resizeMode="cover"
            />
          ))}
        </View>
      ),
    },
    {
      id: 2,
      title: 'Get a special offer!',
      description: 'Sign-up today and enjoy exclusive discounts with a daily deal on your first meal.',
      content: (
        <View style={styles.imageContainer}>
          <Pressable 
            style={styles.backButton}
            onPress={handleBack}
          >
            <Text style={styles.backButtonIcon}>←</Text>
          </Pressable>
          <Image
            source={{ uri: deliveryImage }}
            style={styles.featureImage}
            resizeMode="cover"
          />
        </View>
      ),
    },
    {
      id: 3,
      title: 'Track your order now!',
      description: 'Follow your meal in real time, from the kitchen straight to your door.',
      content: (
        <View style={styles.imageContainer}>
          <Pressable 
            style={styles.backButton}
            onPress={handleBack}
          >
            <Text style={styles.backButtonIcon}>←</Text>
          </Pressable>
          <Image
            source={{ uri: trackingImage }}
            style={styles.featureImage}
            resizeMode="contain"
          />
        </View>
      ),
    },
  ];

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      const nextSlide = currentSlide + 1;
      setCurrentSlide(nextSlide);
      scrollViewRef.current?.scrollTo({
        x: nextSlide * screenWidth,
        animated: true,
      });
    } else {
      // Navigate to login or role selection
      navigation.navigate('Login');
    }
  };

  const handleSkip = () => {
    navigation.navigate('Login');
  };

  const handleScroll = (event: any) => {
    const slideIndex = Math.round(event.nativeEvent.contentOffset.x / screenWidth);
    setCurrentSlide(slideIndex);
  };

  const renderProgressDots = () => {
    return (
      <View style={styles.progressContainer}>
        {slides.map((_, index) => (
          <View
            key={index}
            style={[
              styles.progressDot,
              index === currentSlide ? styles.activeDot : styles.inactiveDot,
            ]}
          />
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#F97316" />
      
      {/* Logo Screen */}
      <View style={styles.logoContainer}>
        <View style={styles.logoIcon}>
          <Text style={styles.restaurantIcon}>🍽️</Text>
        </View>
        <Text style={styles.logoText}>ODG Delivery</Text>
      </View>

      {/* Onboarding Slides */}
      <View style={styles.slidesContainer}>
        <ScrollView
          ref={scrollViewRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={handleScroll}
          style={styles.scrollView}
        >
          {slides.map((slide, index) => (
            <View key={slide.id} style={styles.slide}>
              <View style={styles.slideContent}>
                {slide.content}
              </View>
              <View style={styles.slideFooter}>
                <Text style={styles.slideTitle}>{slide.title}</Text>
                <Text style={styles.slideDescription}>{slide.description}</Text>
                {renderProgressDots()}
                <View style={styles.buttonContainer}>
                  <Pressable onPress={handleSkip} style={styles.skipButton}>
                    <Text style={styles.skipButtonText}>Skip</Text>
                  </Pressable>
                  <Pressable onPress={handleNext} style={styles.nextButton}>
                    <Text style={styles.nextButtonText}>Next</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          ))}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F97316',
  },
  logoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
  },
  logoIcon: {
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  restaurantIcon: {
    fontSize: 80,
    transform: [{ rotate: '90deg' }],
  },
  logoText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: 'Poppins',
    textShadowColor: 'rgba(0, 0, 0, 0.1)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  slidesContainer: {
    height: screenHeight * 0.6,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  scrollView: {
    flex: 1,
  },
  slide: {
    width: screenWidth,
    flex: 1,
  },
  slideContent: {
    flex: 1,
    padding: 16,
  },
  foodGrid: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'space-between',
  },
  foodImage: {
    width: '30%',
    aspectRatio: 1,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  imageContainer: {
    flex: 1,
    position: 'relative',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  featureImage: {
    width: '100%',
    height: '100%',
  },
  slideFooter: {
    paddingHorizontal: 32,
    paddingBottom: 32,
    alignItems: 'center',
    paddingTop: 16,
  },
  slideTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
    textAlign: 'center',
    fontFamily: 'Poppins',
  },
  slideDescription: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 32,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 16,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 32,
    justifyContent: 'center',
  },
  progressDot: {
    height: 6,
    borderRadius: 3,
    marginHorizontal: 2,
  },
  activeDot: {
    width: 24,
    backgroundColor: '#F97316',
  },
  inactiveDot: {
    width: 8,
    backgroundColor: '#D1D5DB',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 8,
  },
  skipButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  skipButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#6B7280',
  },
  nextButton: {
    backgroundColor: '#F97316',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  backButton: {
    position: 'absolute',
    top: 24,
    left: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  backButtonIcon: {
    fontSize: 20,
    color: '#F97316',
    fontWeight: 'bold',
  },
});

export default WelcomeScreen;
