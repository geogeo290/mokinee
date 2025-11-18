import React, { useState, useMemo } from "react";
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
  Platform,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useNavigation } from "@react-navigation/native";
import { useTranslation } from 'react-i18next';

const { width } = Dimensions.get('window');

export function Marketplacevet() {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const [productName, setProductName] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [description, setDescription] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);

  const categories = useMemo(() => [
    { id: "1", name: t('marketplacevet.categories.medicaments'), key: "medicaments", icon: "pill" },
    { id: "2", name: t('marketplacevet.categories.vaccins'), key: "vaccins", icon: "needle" },
    { id: "3", name: t('marketplacevet.categories.equipements'), key: "equipements", icon: "medical-bag" },
    { id: "4", name: t('marketplacevet.categories.supplements'), key: "supplements", icon: "nutrition" },
    { id: "5", name: t('marketplacevet.categories.antiparasitaires'), key: "antiparasitaires", icon: "bug" },
    { id: "6", name: t('marketplacevet.categories.produitsSoin'), key: "produitsSoin", icon: "hand-heart" },
  ], [t]);

  const handleImagePicker = () => {
    Alert.alert(
      t('marketplacevet.alertImageTitle'), 
      t('marketplacevet.alertImageMessage')
    );
  };

  const handlePublish = () => {
    if (!productName || !category || !price || !stock) {
      Alert.alert(
        t('marketplacevet.alertErrorTitle'), 
        t('marketplacevet.alertErrorMessage')
      );
      return;
    }
    Alert.alert(
      t('marketplacevet.alertSuccessTitle'), 
      t('marketplacevet.alertSuccessMessage')
    );
    // Réinitialiser le formulaire
    setProductName("");
    setCategory("");
    setPrice("");
    setStock("");
    setDescription("");
    setSelectedImage(null);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0a7b46" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('marketplacevet.headerTitle')}</Text>
        <View style={styles.headerRight}>
          <MaterialCommunityIcons name="stethoscope" size={24} color="#fff" />
        </View>
      </View>

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Image Upload Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('marketplacevet.photoLabel')}</Text>
          <TouchableOpacity 
            style={styles.imageUploadContainer}
            onPress={handleImagePicker}
          >
            {selectedImage ? (
              <Image source={{ uri: selectedImage }} style={styles.uploadedImage} />
            ) : (
              <View style={styles.uploadPlaceholder}>
                <MaterialCommunityIcons name="camera-plus" size={50} color="#0a7b46" />
                <Text style={styles.uploadText}>{t('marketplacevet.photoUploadText')}</Text>
                <Text style={styles.uploadSubtext}>{t('marketplacevet.photoUploadSubtext')}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Product Name */}
        <View style={styles.section}>
          <Text style={styles.label}>{t('marketplacevet.productNameLabel')}</Text>
          <TextInput
            style={styles.input}
            placeholder={t('marketplacevet.productNamePlaceholder')}
            placeholderTextColor="#999"
            value={productName}
            onChangeText={setProductName}
          />
        </View>

        {/* Category Selection */}
        <View style={styles.section}>
          <Text style={styles.label}>{t('marketplacevet.categoryLabel')}</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.categoryScroll}
          >
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.categoryCard,
                  category === cat.name && styles.categoryCardActive
                ]}
                onPress={() => setCategory(cat.name)}
              >
                <MaterialCommunityIcons 
                  name={cat.icon} 
                  size={28} 
                  color={category === cat.name ? "#fff" : "#0a7b46"} 
                />
                <Text style={[
                  styles.categoryCardText,
                  category === cat.name && styles.categoryCardTextActive
                ]}>
                  {cat.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Price and Stock Row */}
        <View style={styles.rowContainer}>
          <View style={[styles.section, styles.halfWidth]}>
            <Text style={styles.label}>{t('marketplacevet.priceLabel')}</Text>
            <TextInput
              style={styles.input}
              placeholder={t('marketplacevet.pricePlaceholder')}
              placeholderTextColor="#999"
              keyboardType="numeric"
              value={price}
              onChangeText={setPrice}
            />
          </View>

          <View style={[styles.section, styles.halfWidth]}>
            <Text style={styles.label}>{t('marketplacevet.stockLabel')}</Text>
            <TextInput
              style={styles.input}
              placeholder={t('marketplacevet.stockPlaceholder')}
              placeholderTextColor="#999"
              keyboardType="numeric"
              value={stock}
              onChangeText={setStock}
            />
          </View>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.label}>{t('marketplacevet.descriptionLabel')}</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder={t('marketplacevet.descriptionPlaceholder')}
            placeholderTextColor="#999"
            multiline
            numberOfLines={6}
            textAlignVertical="top"
            value={description}
            onChangeText={setDescription}
          />
        </View>

        {/* Additional Info Card */}
        <View style={styles.infoCard}>
          <MaterialCommunityIcons name="information" size={24} color="#0a7b46" />
          <View style={styles.infoTextContainer}>
            <Text style={styles.infoTitle}>{t('marketplacevet.infoTitle')}</Text>
            <Text style={styles.infoText}>{t('marketplacevet.infoText')}</Text>
          </View>
        </View>

        {/* Publish Button */}
        <TouchableOpacity 
          style={styles.publishButton}
          onPress={handlePublish}
        >
          <MaterialCommunityIcons name="check-circle" size={24} color="#fff" />
          <Text style={styles.publishButtonText}>{t('marketplacevet.publishButton')}</Text>
        </TouchableOpacity>

        {/* My Products Link */}
        <TouchableOpacity onPress={() => navigation.navigate('produits')} style={styles.myProductsLink}>
          <MaterialCommunityIcons name="package-variant" size={20} color="#0a7b46" />
          <Text style={styles.myProductsText}>{t('marketplacevet.myProductsLink')}</Text>
          <Ionicons name="arrow-forward" size={18} color="#0a7b46" />
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f5f5f5',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    paddingVertical: 15,
    backgroundColor: "#0a7b46",
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#fff",
    flex: 1,
    textAlign: "center",
    marginHorizontal: 10,
  },
  headerRight: {
    width: 40,
    alignItems: "center",
  },

  // Scroll View
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },

  // Section
  section: {
    marginHorizontal: 15,
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 12,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },

  // Image Upload
  imageUploadContainer: {
    width: "100%",
    height: 200,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#0a7b46",
    borderStyle: "dashed",
    overflow: "hidden",
  },
  uploadPlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f0f9f4",
  },
  uploadedImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  uploadText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0a7b46",
    marginTop: 10,
  },
  uploadSubtext: {
    fontSize: 12,
    color: "#777",
    marginTop: 5,
  },

  // Input
  input: {
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 15,
    color: "#000",
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  textArea: {
    height: 120,
    paddingTop: 12,
  },

  // Category Cards
  categoryScroll: {
    marginTop: 10,
  },
  categoryCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: 15,
    paddingHorizontal: 20,
    marginRight: 12,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#0a7b46",
    minWidth: 100,
  },
  categoryCardActive: {
    backgroundColor: "#0a7b46",
    borderColor: "#0a7b46",
  },
  categoryCardText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0a7b46",
    marginTop: 8,
    textAlign: "center",
  },
  categoryCardTextActive: {
    color: "#fff",
  },

  // Row Container
  rowContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginHorizontal: 15,
    marginTop: 20,
  },
  halfWidth: {
    flex: 1,
    marginHorizontal: 0,
    marginTop: 0,
  },

  // Info Card
  infoCard: {
    flexDirection: "row",
    backgroundColor: "#e8f5e9",
    borderRadius: 12,
    padding: 15,
    marginHorizontal: 15,
    marginTop: 25,
    borderLeftWidth: 4,
    borderLeftColor: "#0a7b46",
  },
  infoTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0a7b46",
    marginBottom: 8,
  },
  infoText: {
    fontSize: 13,
    color: "#555",
    lineHeight: 20,
  },

  // Publish Button
  publishButton: {
    flexDirection: "row",
    backgroundColor: "#0a7b46",
    borderRadius: 12,
    paddingVertical: 16,
    marginHorizontal: 15,
    marginTop: 30,
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
    shadowColor: '#0a7b46',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  publishButtonText: {
    fontSize: 17,
    fontWeight: "700",
    color: "#fff",
    marginLeft: 10,
  },

  // My Products Link
  myProductsLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
    paddingVertical: 12,
  },
  myProductsText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#0a7b46",
    marginLeft: 8,
    marginRight: 5,
  },
});