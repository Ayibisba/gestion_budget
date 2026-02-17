import React, { useState, useRef } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
  StatusBar,
  Image,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import colors from "../theme/colors";
import { OnboardingData } from "../constants/OnboardingData";

const { width, height } = Dimensions.get("window");

export default function OnboardingScreen({ navigation }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const handleNext = () => {
    if (currentIndex < OnboardingData.length - 1) {
      flatListRef.current?.scrollToIndex({
        index: currentIndex + 1,
        animated: true,
      });
    } else {
      navigation.replace("Auth");
    }
  };

  const handleSkip = () => {
    navigation.replace("Auth");
  };

  const renderItem = ({ item, index }) => {
    const inputRange = [
      (index - 1) * width,
      index * width,
      (index + 1) * width,
    ];

    const scale = scrollX.interpolate({
      inputRange,
      outputRange: [0.7, 1, 0.7],
      extrapolate: "clamp",
    });

    const opacity = scrollX.interpolate({
      inputRange,
      outputRange: [0.3, 1, 0.3],
      extrapolate: "clamp",
    });

    const translateY = scrollX.interpolate({
      inputRange,
      outputRange: [50, 0, 50],
      extrapolate: "clamp",
    });

    return (
      <View style={styles.slide}>
        {/* Background décoratif avec gradient */}
        <View style={styles.backgroundDecorations}>
          <LinearGradient
            colors={[...item.gradient, "transparent"]}
            style={styles.gradientCircle1}
          />
          <LinearGradient
            colors={["transparent", ...item.gradient]}
            style={styles.gradientCircle2}
          />
        </View>

        <Animated.View
          style={[
            styles.content,
            {
              opacity,
              transform: [{ scale }, { translateY }],
            },
          ]}
        >
          {/* Grande icône centrale avec fond gradient */}
          <View style={styles.iconWrapper}>
            <LinearGradient
              colors={item.gradient}
              style={styles.iconGradientBg}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.iconEmoji}>{item.icon}</Text>
            </LinearGradient>
          </View>

          {/* Titre principal */}
          <Text style={styles.title}>{item.title}</Text>

          {/* Sous-titre */}
          <Text style={styles.subtitle}>{item.subtitle}</Text>

          {/* Features (points clés) */}
          <View style={styles.featuresContainer}>
            {item.features.map((feature, idx) => (
              <View key={idx} style={styles.featureItem}>
                <Text style={styles.featureIcon}>{feature.icon}</Text>
                <Text style={styles.featureText}>{feature.text}</Text>
              </View>
            ))}
          </View>
        </Animated.View>
      </View>
    );
  };

  const Pagination = () => {
    return (
      <View style={styles.paginationContainer}>
        {OnboardingData.map((_, index) => {
          const inputRange = [
            (index - 1) * width,
            index * width,
            (index + 1) * width,
          ];

          const dotWidth = scrollX.interpolate({
            inputRange,
            outputRange: [10, 30, 10],
            extrapolate: "clamp",
          });

          const opacity = scrollX.interpolate({
            inputRange,
            outputRange: [0.3, 1, 0.3],
            extrapolate: "clamp",
          });

          return (
            <Animated.View
              key={index}
              style={[
                styles.paginationDot,
                {
                  width: dotWidth,
                  opacity,
                  backgroundColor:
                    currentIndex === index ? colors.primary : colors.textMuted,
                },
              ]}
            />
          );
        })}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />

      {/* Bouton Skip */}
      {currentIndex < OnboardingData.length - 1 && (
        <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
          <Text style={styles.skipText}>Passer</Text>
        </TouchableOpacity>
      )}

      {/* Carousel */}
      <FlatList
        ref={flatListRef}
        data={OnboardingData}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false }
        )}
        onMomentumScrollEnd={(event) => {
          const index = Math.round(event.nativeEvent.contentOffset.x / width);
          setCurrentIndex(index);
        }}
        scrollEventThrottle={16}
      />

      {/* Footer */}
      <View style={styles.footer}>
        {/* Pagination */}
        <Pagination />

        {/* Bouton principal avec gradient */}
        <TouchableOpacity
          style={styles.nextButtonWrapper}
          onPress={handleNext}
          activeOpacity={0.9}
        >
          <LinearGradient
            colors={[colors.gradientStart, colors.gradientEnd]}
            style={styles.nextButton}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={styles.nextButtonText}>
              {currentIndex === OnboardingData.length - 1
                ? "Commencer"
                : "Suivant"}
            </Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Lien connexion (dernière slide) */}
        {currentIndex === OnboardingData.length - 1 && (
          <TouchableOpacity
            style={styles.loginLink}
            onPress={() => navigation.replace("Auth")}
          >
            <Text style={styles.loginLinkText}>
              Déjà un compte ?{" "}
              <Text style={styles.loginLinkBold}>Se connecter</Text>
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  skipButton: {
    position: "absolute",
    top: 50,
    right: 20,
    zIndex: 10,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: colors.surface,
    borderRadius: 20,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  skipText: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: "600",
  },

  slide: {
    width,
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  backgroundDecorations: {
    position: "absolute",
    width: "100%",
    height: "100%",
  },

  gradientCircle1: {
    position: "absolute",
    width: 300,
    height: 300,
    borderRadius: 150,
    top: -100,
    right: -100,
    opacity: 0.15,
  },

  gradientCircle2: {
    position: "absolute",
    width: 250,
    height: 250,
    borderRadius: 125,
    bottom: -50,
    left: -50,
    opacity: 0.15,
  },

  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
    paddingTop: 100,
  },

  iconWrapper: {
    marginBottom: 40,
  },

  iconGradientBg: {
    width: 140,
    height: 140,
    borderRadius: 70,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },

  iconEmoji: {
    fontSize: 70,
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: colors.text,
    textAlign: "center",
    marginBottom: 16,
    lineHeight: 36,
    paddingHorizontal: 10,
  },

  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 32,
    paddingHorizontal: 20,
  },

  featuresContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 20,
  },

  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },

  featureIcon: {
    fontSize: 18,
    marginRight: 8,
  },

  featureText: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: "600",
  },

  footer: {
    paddingBottom: 40,
    paddingHorizontal: 30,
  },

  paginationContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 30,
    height: 20,
  },

  paginationDot: {
    height: 10,
    borderRadius: 5,
    marginHorizontal: 5,
  },

  nextButtonWrapper: {
    width: "100%",
    height: 56,
    borderRadius: 28,
    overflow: "hidden",
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },

  nextButton: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  nextButtonText: {
    color: colors.textLight,
    fontSize: 18,
    fontWeight: "bold",
  },

  loginLink: {
    alignItems: "center",
    paddingVertical: 16,
  },

  loginLinkText: {
    color: colors.textMuted,
    fontSize: 14,
  },

  loginLinkBold: {
    color: colors.primary,
    fontWeight: "bold",
  },
});