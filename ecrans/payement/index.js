import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Dimensions,
  StatusBar,
  Alert,
} from "react-native";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useNavigation } from "@react-navigation/native";
import { useTranslation } from 'react-i18next'; // Import du hook de traduction
import { Platform } from 'react-native';

const { width, height } = Dimensions.get("window");

export function Payement({ route }) {
  const navigation = useNavigation();
  const { t } = useTranslation(); // Initialisation de la traduction
  const { product } = route?.params || {
    product: {
      title: "Cyclofin",
      price: "5 000 F CFA",
      image: require("../../assets/images/c1.jpeg")
    }
  };

  const [phoneNumber, setPhoneNumber] = useState("");
  const [confirmPhone, setConfirmPhone] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePayment = () => {
    if (!phoneNumber || !confirmPhone) {
      Alert.alert(t('payement.alerts.error'), t('payement.alerts.fillAllFields'));
      return;
    }

    if (phoneNumber !== confirmPhone) {
      Alert.alert(t('payement.alerts.error'), t('payement.alerts.phoneNotMatch'));
      return;
    }

    if (phoneNumber.length < 9) {
      Alert.alert(t('payement.alerts.error'), t('payement.alerts.invalidPhone'));
      return;
    }

    setIsProcessing(true);
    
    // Simulation du processus de paiement
    setTimeout(() => {
      setIsProcessing(false);
      Alert.alert(
        t('payement.alerts.paymentInitiated'),
        t('payement.alerts.confirmMessage'),
        [
          {
            text: t('payement.alerts.ok'),
            onPress: () => navigation.goBack()
          }
        ]
      );
    }, 1500);
  };

  const formatPrice = (price) => {
    return price.replace(/\s/g, "");
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="white" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <MaterialCommunityIcons name="arrow-left" size={width * 0.06} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('payement.title')}</Text>
        <View style={{ width: width * 0.1 }} />
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Orange Money Logo */}
        <View style={styles.logoContainer}>
          <Image 
            source={require("../../assets/images/om.png")} 
            style={styles.orangeMoneyLogo}
            resizeMode="contain"
          />
          <Text style={styles.logoSubtext}>{t('payement.securePayment')}</Text>
        </View>

        {/* Product Summary */}
        <View style={styles.productCard}>
          <Text style={styles.sectionTitle}>{t('payement.orderSummary.title')}</Text>
          <View style={styles.productInfo}>
            <Image source={product.image} style={styles.productImage} />
            <View style={styles.productDetails}>
              <Text style={styles.productTitle}>{product.title}</Text>
              <Text style={styles.productPrice}>{formatPrice(product.price)}</Text>
            </View>
          </View>
        </View>

        {/* Payment Details */}
        <View style={styles.paymentCard}>
          <Text style={styles.sectionTitle}>{t('payement.paymentDetails.title')}</Text>
          
          <View style={styles.totalContainer}>
            <Text style={styles.totalLabel}>{t('payement.paymentDetails.totalAmount')}</Text>
            <Text style={styles.totalAmount}>{formatPrice(product.price)}</Text>
          </View>

          {/* Phone Number Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              {t('payement.form.phoneLabel')} <Text style={styles.required}>{t('payement.form.required')}</Text>
            </Text>
            <View style={styles.inputContainer}>
              <MaterialCommunityIcons 
                name="phone" 
                size={width * 0.05} 
                color="#2e7d32" 
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder={t('payement.form.phonePlaceholder')}
                placeholderTextColor="#999"
                keyboardType="phone-pad"
                maxLength={9}
                value={phoneNumber}
                onChangeText={setPhoneNumber}
              />
            </View>
          </View>

          {/* Confirm Phone Number */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              {t('payement.form.confirmPhoneLabel')} <Text style={styles.required}>{t('payement.form.required')}</Text>
            </Text>
            <View style={styles.inputContainer}>
              <MaterialCommunityIcons 
                name="phone-check" 
                size={width * 0.05} 
                color="#2e7d32" 
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder={t('payement.form.phonePlaceholder')}
                placeholderTextColor="#999"
                keyboardType="phone-pad"
                maxLength={9}
                value={confirmPhone}
                onChangeText={setConfirmPhone}
              />
            </View>
          </View>

          {/* Info Box */}
          <View style={styles.infoBox}>
            <Ionicons name="information-circle" size={width * 0.05} color="#2e7d32" />
            <Text style={styles.infoText}>
              {t('payement.form.infoMessage')}
            </Text>
          </View>
        </View>

        {/* Security Info */}
        <View style={styles.securityContainer}>
          <MaterialCommunityIcons name="shield-check" size={width * 0.05} color="#0a7b46" />
          <Text style={styles.securityText}>
            {t('payement.security.message')}
          </Text>
        </View>

        {/* Payment Button */}
        <TouchableOpacity 
          style={[styles.payButton, isProcessing && styles.payButtonDisabled]}
          onPress={handlePayment}
          disabled={isProcessing}
        >
          {isProcessing ? (
            <Text style={styles.payButtonText}>{t('payement.buttons.processing')}</Text>
          ) : (
            <>
              <MaterialCommunityIcons name="lock" size={width * 0.05} color="#fff" />
              <Text style={styles.payButtonText}>{t('payement.buttons.pay')}</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Help Text */}
        <Text style={styles.helpText}>
          {t('payement.help.text')}
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor:  "#2e7d32",
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.02,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  backButton: {
    padding: width * 0.02,
  },
  headerTitle: {
    fontSize: width * 0.045,
    fontWeight: "700",
    color: "#fff",
    flex: 1,
    textAlign: "center",
  },

  // Scroll View
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: height * 0.03,
  },

  // Logo Section
  logoContainer: {
    alignItems: "center",
    paddingVertical: height * 0.04,
    backgroundColor: "#fff",
    marginBottom: height * 0.02,
  },
  orangeMoneyLogo: {
    width: width * 0.5,
    height: width * 0.25,
    marginBottom: height * 0.015,
  },
  logoSubtext: {
    fontSize: width * 0.035,
    color: "#666",
  },

  // Product Card
  productCard: {
    backgroundColor: "#fff",
    marginHorizontal: width * 0.04,
    marginBottom: height * 0.02,
    borderRadius: 12,
    padding: width * 0.04,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  sectionTitle: {
    fontSize: width * 0.045,
    fontWeight: "700",
    color: "#000",
    marginBottom: height * 0.015,
  },
  productInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  productImage: {
    width: width * 0.2,
    height: width * 0.2,
    borderRadius: 8,
    marginRight: width * 0.03,
  },
  productDetails: {
    flex: 1,
  },
  productTitle: {
    fontSize: width * 0.04,
    fontWeight: "600",
    color: "#000",
    marginBottom: 4,
  },
  productPrice: {
    fontSize: width * 0.045,
    fontWeight: "700",
    color: "#FF7900",
  },

  // Payment Card
  paymentCard: {
    backgroundColor: "#fff",
    marginHorizontal: width * 0.04,
    marginBottom: height * 0.02,
    borderRadius: 12,
    padding: width * 0.04,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  totalContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: height * 0.015,
    marginBottom: height * 0.02,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  totalLabel: {
    fontSize: width * 0.04,
    color: "#666",
  },
  totalAmount: {
    fontSize: width * 0.05,
    fontWeight: "800",
    color: "#000",
  },

  // Input Group
  inputGroup: {
    marginBottom: height * 0.02,
  },
  inputLabel: {
    fontSize: width * 0.035,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  required: {
    color: "#FF7900",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f9f9f9",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    paddingHorizontal: width * 0.03,
  },
  inputIcon: {
    marginRight: width * 0.02,
  },
  input: {
    flex: 1,
    paddingVertical: height * 0.015,
    fontSize: width * 0.04,
    color: "#000",
  },

  // Info Box
  infoBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF5ED",
    padding: width * 0.03,
    borderRadius: 8,
    marginTop: height * 0.01,
  },
  infoText: {
    flex: 1,
    fontSize: width * 0.032,
    color: "#666",
    marginLeft: width * 0.02,
    lineHeight: width * 0.045,
  },

  // Security
  securityContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: width * 0.04,
    marginBottom: height * 0.02,
  },
  securityText: {
    fontSize: width * 0.035,
    color: "#0a7b46",
    marginLeft: width * 0.02,
    fontWeight: "600",
  },

  // Pay Button
  payButton: {
    backgroundColor:  "#0a7b46",
    marginHorizontal: width * 0.04,
    paddingVertical: height * 0.018,
    borderRadius: 30,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
    shadowColor:  "#0a7b46",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    marginBottom: height * 0.015,
  },
  payButtonDisabled: {
    backgroundColor: "#ccc",
    elevation: 0,
  },
  payButtonText: {
    color: "#fff",
    fontSize: width * 0.045,
    fontWeight: "700",
    marginLeft: width * 0.02,
  },

  // Help Text
  helpText: {
    textAlign: "center",
    fontSize: width * 0.032,
    color: "#999",
    marginHorizontal: width * 0.04,
  },
});