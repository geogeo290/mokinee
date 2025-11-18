import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  Dimensions,
  StatusBar,
  Alert,
} from "react-native";

import Ionicons from "react-native-vector-icons/Ionicons";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import { useNavigation } from "@react-navigation/native";
import { Platform } from 'react-native';
import { useTranslation } from 'react-i18next';

const { width, height } = Dimensions.get("window");
const cardMargin = width * 0.025;
const cardWidth = (width - cardMargin * 3) / 2;

export function Produits() {
  const [activeCategory, setActiveCategory] = useState("Medicaments");
  const navigation = useNavigation();
  const { t } = useTranslation();

  const categories = [
    { key: "medicaments", label: t('produits.categories.medicaments') },
    { key: "accessoires", label: t('produits.categories.accessoires') },
    { key: "aliments", label: t('produits.categories.aliments') },
    { key: "vitamines", label: t('produits.categories.vitamines') }
  ];

  const [products, setProducts] = useState([
    { 
      id: "1", 
      titleKey: "cyclofin", 
      price: "5 000 F CFA", 
      locationKey: "nord", 
      image: require("../../assets/images/c1.jpeg") 
    },
    { 
      id: "2", 
      titleKey: "diphteria", 
      price: "8 000 F CFA", 
      locationKey: "extremeNord", 
      image: require("../../assets/images/c2.jpeg") 
    },
    { 
      id: "3", 
      titleKey: "vitaminec", 
      price: "10 000 F CFA", 
      locationKey: "adamaoua", 
      image: require("../../assets/images/c3.jpeg") 
    },
    { 
      id: "4", 
      titleKey: "ixine", 
      price: "4 000 F CFA", 
      locationKey: "est", 
      image: require("../../assets/images/c4.jpeg") 
    },
    { 
      id: "5", 
      titleKey: "vermifuge", 
      price: "8 000 F CFA", 
      locationKey: "centre", 
      image: require("../../assets/images/c5.jpeg") 
    },
    { 
      id: "6", 
      titleKey: "feedia", 
      price: "50 000 F CFA", 
      locationKey: "extremeNord", 
      image: require("../../assets/images/c6.jpeg") 
    },
    { 
      id: "7", 
      titleKey: "aliments", 
      price: "20 000 F CFA", 
      locationKey: "sud", 
      image: require("../../assets/images/c7.jpeg") 
    },
    { 
      id: "8", 
      titleKey: "vidboo", 
      price: "9 000 F CFA", 
      locationKey: "extremeNord", 
      image: require("../../assets/images/c8.jpeg") 
    },
  ]);

  const handleEdit = (item) => {
    // Navigation vers la page d'édition avec les données du produit
    navigation.navigate('EditProduit', { product: item });
  };

  const handleDelete = (item) => {
    const productName = t(`produits.products.${item.titleKey}`);
    
    Alert.alert(
      t('produits.actions.deleteTitle'),
      t('produits.actions.deleteMessage', { productName }),
      [
        {
          text: t('produits.actions.cancel'),
          style: 'cancel'
        },
        {
          text: t('produits.actions.confirm'),
          style: 'destructive',
          onPress: () => {
            // Supprimer le produit de la liste
            setProducts(products.filter(p => p.id !== item.id));
            Alert.alert(
              t('produits.actions.successTitle'), 
              t('produits.actions.successMessage')
            );
          }
        }
      ]
    );
  };

  const renderProduct = ({ item }) => (
    <View style={styles.card}>
      <Image source={item.image} style={styles.cardImage} />
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {t(`produits.products.${item.titleKey}`)}
        </Text>
        <Text style={styles.cardPrice}>{item.price}</Text>
        <Text style={styles.cardLocation} numberOfLines={1}>
          {t(`produits.locations.${item.locationKey}`)}
        </Text>
        
        {/* Boutons d'action */}
        <View style={styles.cardFooter}>
          <MaterialCommunityIcons name="heart-outline" size={width * 0.05} color="black" />
          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={styles.editButton}
              onPress={() => handleEdit(item)}
            >
              <MaterialIcons name="edit" size={width * 0.045} color="#0a7b46" />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.deleteButton}
              onPress={() => handleDelete(item)}
            >
              <MaterialIcons name="delete" size={width * 0.045} color="#d32f2f" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={width * 0.06} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('produits.title')}</Text>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={width * 0.05} color="#777" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder={t('produits.searchPlaceholder')}
          placeholderTextColor="#999"
        />
      </View>

      {/* Categories */}
      <View style={styles.categoryContainer}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={categories}
          keyExtractor={(item) => item.key}
          renderItem={({ item: cat }) => (
            <TouchableOpacity
              style={[
                styles.categoryButton,
                activeCategory === cat.key && styles.categoryButtonActive,
              ]}
              onPress={() => setActiveCategory(cat.key)}
            >
              <Text
                style={[
                  styles.categoryText,
                  activeCategory === cat.key && styles.categoryTextActive,
                ]}
              >
                {cat.label}
              </Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.categoryListContent}
        />
      </View>

      {/* Products Grid */}
      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        renderItem={renderProduct}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.productListContent}
        showsVerticalScrollIndicator={false}
      />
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
    paddingHorizontal: width * 0.04,
    marginBottom: height * 0.015,
  },
  headerTitle: {
    fontSize: width * 0.06,
    fontWeight: "800",
    color: "#000",
    flex: 1,
    textAlign: "center",
    marginTop: height * 0.01,
  },

  // Search
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f0f0f0",
    marginHorizontal: width * 0.04,
    borderRadius: 8,
    marginBottom: height * 0.015,
  },
  searchIcon: { marginLeft: width * 0.03 },
  searchInput: {
    flex: 1,
    paddingVertical: height * 0.012,
    paddingHorizontal: width * 0.02,
    fontSize: width * 0.04,
    color: "#000",
  },

  // Categories
  categoryContainer: { marginBottom: height * 0.02, paddingHorizontal: width * 0.04 },
  categoryButton: {
    paddingVertical: height * 0.01,
    paddingHorizontal: width * 0.045,
    borderRadius: 20,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ccc",
    marginRight: width * 0.025,
    minWidth: width * 0.18,
    alignItems: "center",
  },
  categoryButtonActive: { backgroundColor: "#0a7b46", borderColor: "#0a7b46" },
  categoryText: { color: "#000", fontSize: width * 0.035, fontWeight: "500" },
  categoryTextActive: { color: "#fff" },

  // Products Grid
  productListContent: { paddingHorizontal: cardMargin / 2, paddingBottom: height * 0.05 },
  row: { justifyContent: "flex-start" },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: height * 0.015,
    width: cardWidth,
    marginLeft: cardMargin / 2,
    marginRight: cardMargin / 2,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    overflow: "hidden",
  },
  cardImage: { width: "100%", height: height * 0.15, resizeMode: "cover" },
  cardContent: { padding: width * 0.02 },
  cardTitle: { fontSize: width * 0.035, fontWeight: "bold", color: "#000", marginBottom: 2 },
  cardPrice: { fontSize: width * 0.032, fontWeight: "600", color: "#0a7b46", marginBottom: 2 },
  cardLocation: { fontSize: width * 0.03, color: "#777", marginBottom: 6, marginTop: 2 },
  
  // Card Footer
  cardFooter: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center", 
    marginTop: 5 
  },
  
  // Action Buttons
  actionButtons: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  editButton: {
    backgroundColor: "#e3f2fd",
    padding: width * 0.015,
    borderRadius: 20,
  },
  deleteButton: {
    backgroundColor: "#ffebee",
    padding: width * 0.015,
    borderRadius: 20,
  },

  // Back button
  backButton: {
    backgroundColor: "#0a7b46",
    borderRadius: 30,
    width: width * 0.1,
    height: width * 0.1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: height * 0.015,
    marginRight: width * 0.04,
  },
});