import { useNavigation } from '@react-navigation/native';
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  Dimensions,
  Image,
  ScrollView,
  Share,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

const {width, height} = Dimensions.get('window');

export function Carne()  {
  const navigation = useNavigation();
  const handleShare = async () => {
    try {
      await Share.share({
        message: `Fiche vétérinaire - 6589fhkrt5
Genre: goudali, Sexe: male
Âge: 5 mois, Poids: 250 Kg, Taille: 1,70m
Vaccin effectué: aucun
Maladie: rien à signaler
Symptômes: rien à signaler
Prescription: aucune
Calendrier de vermifugation: 03/10/2025
Fait par Dr Patrice Nsongang, le 03/09/2025`,
      });
    } catch (error) {
      console.error('Erreur lors du partage:', error);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="white" barStyle="dark-content" />
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Image et navigation */}
        <View style={styles.imageContainer}>
          <Image
            source={require('../../assets/images/carnet.jpg')}
            style={styles.cowImage}
            resizeMode="cover"
          />
          
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <View style={styles.navigationButton}>
              <Icon name="arrow-back" size={20} color="black" />
            </View>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
            <View style={styles.navigationButton}>
              <Icon name="share" size={20} color="black" />
            </View>
          </TouchableOpacity>
          
          <View style={styles.imageCounter}>
            <Text style={styles.imageCounterText}>1 | 1</Text>
          </View>
        </View>

        {/* Infos principales */}
        <View style={styles.mainInfo}>
          <View style={styles.headerRow}>
            <Text style={styles.animalId}>6589fhkrt5</Text>
            <Text style={styles.date}>03/09/2025</Text>
          </View>
          
          <Text style={styles.genre}>Genre : goudali</Text>
          <Text style={styles.sexe}>Sexe : male</Text>
          
          <View style={styles.badgesContainer}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Age : 5 mois</Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Poids : 250 Kg</Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Taille : 1,70m</Text>
            </View>
          </View>
        </View>

        {/* Infos médicales */}
        <View style={styles.medicalInfo}>
          <Text style={styles.medicalItem}>
            <Text style={styles.medicalLabel}>Vaccin effectué :</Text> aucun
          </Text>
          <Text style={styles.medicalItem}>
            <Text style={styles.medicalLabel}>Maladie :</Text> rien à signaler
          </Text>
          <Text style={styles.medicalItem}>
            <Text style={styles.medicalLabel}>Symptômes :</Text> rien à signaler
          </Text>
          <Text style={styles.medicalItem}>
            <Text style={styles.medicalLabel}>Prescription :</Text> aucune
          </Text>
          <Text style={styles.medicalItem}>
            <Text style={styles.medicalLabel}>Calendrier de vermifugation :</Text> 03/10/2025
          </Text>
        </View>

        {/* Note */}
        <View style={styles.noteContainer}>
          <Text style={styles.noteText}>
            L'animal se porte à merveille, aucun problème de santé aux environs.
            Tachez juste de bien surveiller son alimentation et de lui donner beaucoup d'eau.
          </Text>
        </View>

        {/* Signature */}
        <View style={styles.signatureContainer}>
          <Text style={styles.signatureText}>
            Fait par Dr Patrice Nsongang, le 03/09/2025
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f5f5f5',
     paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  scrollView: { flex: 1 },
  imageContainer: {
    position: 'relative',
    height: height * 0.3, // responsive hauteur image
    backgroundColor: '#f0f0f0',
  },
  cowImage: {
    width: '100%',
    height: '100%',
  },
  backButton: { position: 'absolute', top: height * 0.05, left: 20 },
  shareButton: { position: 'absolute', top: height * 0.05, right: 20 },
  navigationButton: {
    width: width * 0.1,
    height: width * 0.1,
    borderRadius: (width * 0.1) / 2,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  imageCounter: {
    position: 'absolute',
    bottom: 15,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  imageCounterText: { color: 'white', fontSize: width * 0.035, fontWeight: '500' },
  mainInfo: { padding: width * 0.05, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  animalId: { fontSize: width * 0.05, fontWeight: '600', color: 'green' },
  date: { fontSize: width * 0.04, color: '#666' },
  genre: { fontSize: width * 0.04, color: 'black', marginBottom: 5 },
  sexe: { fontSize: width * 0.04, color: 'black', marginBottom: 15 },
  badgesContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  badge: {
    backgroundColor: '#f8f8f8',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    paddingHorizontal: width * 0.04,
    paddingVertical: width * 0.02,
    borderRadius: 6,
    marginRight: 8,
    marginBottom: 8,
  },
  badgeText: { fontSize: width * 0.035, color: '#333' },
  medicalInfo: { padding: width * 0.05 },
  medicalItem: { fontSize: width * 0.04, marginBottom: 12, lineHeight: 22, color: 'black' },
  medicalLabel: { fontWeight: '600' },
  noteContainer: {
    margin: width * 0.05,
    padding: width * 0.04,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  noteText: { fontSize: width * 0.038, color: '#495057', lineHeight: 22 },
  signatureContainer: { padding: width * 0.05, alignItems: 'center' },
  signatureText: {
    fontSize: width * 0.038,
    color: '#666',
    fontStyle: 'italic',
    textAlign: 'center',
  },
});
