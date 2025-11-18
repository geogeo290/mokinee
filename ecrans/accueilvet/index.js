// screens/veterinaire/AccueilVeterinaire.js
import React, { useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Dimensions,
  Platform,
  BackHandler,
  Alert,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useUserStore } from '../../store';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

const { width } = Dimensions.get('window');

export function Accueilvet({ navigation }) {
  const { t } = useTranslation();
  const user = useUserStore((state) => state.user);

  // Désactiver le bouton retour UNIQUEMENT sur cette page d'accueil vétérinaire
  useFocusEffect(
    useCallback(() => {
      const backAction = () => {
        Alert.alert(
          t('vet_home_screen.exit_alert.title'), 
          t('vet_home_screen.exit_alert.message'), 
          [
            {
              text: t('vet_home_screen.exit_alert.cancel'), 
              onPress: () => null,
              style: "cancel"
            },
            { 
              text: t('vet_home_screen.exit_alert.confirm'), 
              onPress: () => BackHandler.exitApp() 
            }
          ]
        );
        return true; 
      };

      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        backAction
      );

      return () => backHandler.remove();
    }, [t])
  );

  // Données du dashboard
  const statsCards = [
    { id: 1, value: '50', labelKey: 'sick_animals', color: '#FFEBEE', icon: '🚨' },
    { id: 2, value: '40', labelKey: 'consultations', color: '#FFF9C4', icon: '🩺' },
    { id: 3, value: '178', labelKey: 'products_sold', color: '#FFF3E0', icon: '🏆' },
    { id: 4, value: '05', labelKey: 'appointments_today', color: '#E8EAF6', icon: '📅' },
  ];

  const rendezVous = [
    { id: 1, nom: 'Abouba', ville: 'Maroua', date: '23/09/2025', heure: '10h30' },
    { id: 2, nom: 'Hama', ville: 'Maroua', date: '23/09/2025', heure: '11h10' },
    { id: 3, nom: 'Moussa', ville: 'Maroua', date: '23/09/2025', heure: '11h50' },
    { id: 4, nom: 'Ibrahim', ville: 'Maroua', date: '23/09/2025', heure: '12h30' },
  ];

  const produits = [
    { id: 1, nom: 'vermifuge', prix: '20.000 F CFA', rating: 4.5, image: require('../../assets/images/veterinaire.jpeg') },
    { id: 2, nom: 'vermifuge', prix: '15.000 F CFA', rating: 4.0, image: require('../../assets/images/veterinaire.jpeg') },
  ];

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Text key={i} style={{ color: i <= rating ? '#FFD700' : '#DDD', fontSize: width * 0.035 }}>★</Text>
      );
    }
    return stars;
  };

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={styles.container}>
        
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.profileSection}>
            <TouchableOpacity onPress={() => navigation.navigate('profilvet')}>
              <Image
                source={require('../../assets/images/veterinaire.jpeg')}
                style={styles.profileImage}
              />
            </TouchableOpacity>
            <View>
              <Text style={styles.greeting}>{t('vet_home_screen.header_title')}</Text>
              <Text style={styles.userName}>Dr {user?.nom}</Text>
            </View>
          </View>

          <View style={styles.headerIcons}>
            <TouchableOpacity style={styles.notificationButton} onPress={() => navigation.navigate('paramnotif')}>
              <MaterialIcons name="notifications" size={width * 0.07} color="#000" />
              <View style={styles.notificationBadge}>
                <Text style={styles.badgeText}>3</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* CONTENT */}
        <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollContent}>

          {/* Stats */}
          <View style={styles.statsWrapper}>
            <View style={styles.statsRow}>
              {statsCards.slice(0, 2).map((stat) => (
                <TouchableOpacity
                  key={stat.id}
                  style={[styles.statCard, { backgroundColor: stat.color }]}
                  onPress={() => {
                    if (stat.id === 1) {
                      navigation.navigate('carnetvet');
                    } else if (stat.id === 2) {
                      navigation.navigate('mescarnets');
                    }
                  }}
                >
                  <Text style={styles.statIcon}>{stat.icon}</Text>
                  <Text style={styles.statValue}>{stat.value}</Text>
                  <Text style={styles.statLabel}>{t(`vet_home_screen.stats_cards.${stat.labelKey}`)}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.statsRow}>
              {statsCards.slice(2, 4).map((stat) => (
                <View key={stat.id} style={[styles.statCard, { backgroundColor: stat.color }]}>
                  <Text style={styles.statIcon}>{stat.icon}</Text>
                  <Text style={styles.statValue}>{stat.value}</Text>
                  <Text style={styles.statLabel}>{t(`vet_home_screen.stats_cards.${stat.labelKey}`)}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Rendez-vous */}
          <View style={styles.appointmentsCard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{t('vet_home_screen.appointments_section.title')}</Text>
              <TouchableOpacity style={styles.addButton}>
                <MaterialIcons name="add" size={width * 0.04} color="#fff" />
                <Text style={styles.addButtonText}>{t('vet_home_screen.appointments_section.add_button')}</Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.tableHeader}>
              <Text style={styles.tableHeaderText}>{t('vet_home_screen.appointments_section.table_headers.name')}</Text>
              <Text style={styles.tableHeaderText}>{t('vet_home_screen.appointments_section.table_headers.city')}</Text>
              <Text style={styles.tableHeaderText}>{t('vet_home_screen.appointments_section.table_headers.day')}</Text>
              <Text style={styles.tableHeaderText}>{t('vet_home_screen.appointments_section.table_headers.time')}</Text>
            </View>

            {rendezVous.map((rv) => (
              <View key={rv.id} style={styles.tableRow}>
                <View style={styles.userInfo}>
                  <Image
                    source={require('../../assets/images/veterinaire.jpeg')}
                    style={styles.userAvatar}
                  />
                  {/* ✅ Correctement enveloppé */}
                  <Text style={styles.tableText}>{rv.nom}</Text> 
                </View>
                {/* ✅ Correctement enveloppé */}
                <Text style={styles.tableText}>{rv.ville}</Text> 
                {/* ✅ Correctement enveloppé */}
                <Text style={styles.tableText}>{rv.date}</Text> 
                {/* ✅ Correctement enveloppé */}
                <Text style={styles.tableText}>{rv.heure}</Text> 
              </View>
            ))}
          </View>

          {/* Produits */}
          <View style={styles.productsCard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{t('vet_home_screen.products_section.title')}</Text>
              <MaterialIcons name="more-horiz" size={width * 0.06} color="#666" />
            </View>

            {produits.map((produit) => (
              <View key={produit.id} style={styles.productItem}>
                <Image source={produit.image} style={styles.productImage} />
                <View style={styles.productInfo}>
                  <Text style={styles.productName}>{produit.nom}</Text>
                  <View style={styles.productRating}>
                    {renderStars(produit.rating)}
                  </View>
                  <Text style={styles.productPrice}>{produit.prix}</Text>
                </View>
              </View>
            ))}
          </View>

        </ScrollView>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f5f5f5',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: width * 0.05,
    paddingVertical: width * 0.04,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  profileSection: { flexDirection: 'row', alignItems: 'center' },
  profileImage: { width: width * 0.12, height: width * 0.12, borderRadius: width * 0.06, marginRight: width * 0.03 },
  greeting: { fontSize: width * 0.04, color: '#666' },
  userName: { fontSize: width * 0.045, fontWeight: '600', color: '#000' },
  headerIcons: { flexDirection: 'row', alignItems: 'center' },
  notificationButton: { position: 'relative', marginRight: width * 0.04 },
  notificationBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#F44336',
    borderRadius: 10,
    width: width * 0.05,
    height: width * 0.05,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: { color: '#fff', fontSize: width * 0.03, fontWeight: 'bold' },

  scrollContent: { flex: 1 },

  statsWrapper: { paddingHorizontal: width * 0.04, marginBottom: 20, marginTop: 20 },
  statsRow: { flexDirection: 'row', marginBottom: 15 },
  statCard: {
    flex: 1,
    borderRadius: 15,
    padding: width * 0.05,
    marginHorizontal: width * 0.02,
    alignItems: 'center',
  },
  statIcon: { fontSize: width * 0.08, marginBottom: 10 },
  statValue: { fontSize: width * 0.065, fontWeight: 'bold', color: '#333' },
  statLabel: { fontSize: width * 0.03, color: '#666', textAlign: 'center' },

  appointmentsCard: { backgroundColor: '#fff', borderRadius: 12, padding: width * 0.04, marginHorizontal: width * 0.05, marginBottom: 15 },
  productsCard: { backgroundColor: '#fff', borderRadius: 12, padding: width * 0.04, marginHorizontal: width * 0.05, marginBottom: 20 },

  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  sectionTitle: { fontSize: width * 0.04, fontWeight: '600', color: '#333' },
  addButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#4CAF50', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20 },
  addButtonText: { color: '#fff', fontSize: width * 0.03, marginLeft: 4 },

  tableHeader: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#eee', paddingBottom: 8, marginBottom: 8 },
  tableHeaderText: { flex: 1, fontSize: width * 0.03, fontWeight: '600', color: '#666', textAlign: 'center' },
  tableRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 0.5, borderBottomColor: '#f0f0f0' },
  userInfo: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  userAvatar: { width: width * 0.07, height: width * 0.07, borderRadius: width * 0.035, marginRight: 6 },
  tableText: { flex: 1, fontSize: width * 0.03, color: '#333', textAlign: 'center' },

  productItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  productImage: { width: width * 0.12, height: width * 0.12, borderRadius: 8, marginRight: 10 },
  productInfo: { flex: 1 },
  productName: { fontSize: width * 0.04, fontWeight: '500', color: '#333', marginBottom: 4 },
  productRating: { flexDirection: 'row', marginBottom: 4 },
  productPrice: { fontSize: width * 0.04, fontWeight: '600', color: '#4CAF50' },
});