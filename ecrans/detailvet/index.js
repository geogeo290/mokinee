import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  SafeAreaView,
  ScrollView,
  Image,
  Dimensions,
  Platform,
  Alert,
  Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useUserStore } from '../../store';
import { API_URL } from '@env';

const { width, height } = Dimensions.get('window');

// Détection des tailles d'écran
const isSmallDevice = height < 700;
const isTinyDevice = height < 600;
const isTablet = width > 600;

// Fonction pour normaliser les tailles
const scale = width / 375;
const normalize = (size) => {
  const newSize = size * scale;
  if (Platform.OS === 'ios') {
    return Math.round(newSize);
  }
  return Math.round(newSize) - 2;
};

export function Detailvet() {
  const navigation = useNavigation();
  const route = useRoute();
  const { animal } = route.params;
  
  const token = useUserStore((state) => state.token);
  const [updating, setUpdating] = useState(false);

  // Image par défaut
  const defaultAnimalImage = require('../../assets/images/boeufs.jpg');

  // Fonction pour obtenir la couleur de l'état
  const getEtatColor = (etat) => {
    switch(etat?.toLowerCase()) {
      case 'malade':
        return '#d32f2f';
      case 'en traitement':
        return '#f57c00';
      case 'guéri':
        return '#2e7d32';
      default:
        return '#757575';
    }
  };

  // Fonction pour modifier l'état de l'animal
  const updateEtat = async (nouvelEtat) => {
    Alert.alert(
      'Modifier l\'état',
      `Changer l'état de l'animal à "${nouvelEtat}" ?`,
      [
        {
          text: 'Annuler',
          style: 'cancel'
        },
        {
          text: 'Confirmer',
          onPress: async () => {
            try {
              setUpdating(true);
              const response = await fetch(`${API_URL}/mes-animaux-malades/modifier-etat`, {
                method: 'POST',
                headers: {
                  'Authorization': `Bearer ${token}`,
                  'Accept': 'application/json',
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  id: animal.id,
                  etat: nouvelEtat
                }),
              });

              const data = await response.json();

              if (data.statut === 200) {
                Alert.alert('Succès', 'État modifié avec succès', [
                  {
                    text: 'OK',
                    onPress: () => navigation.goBack()
                  }
                ]);
              } else {
                Alert.alert('Erreur', data.message || 'Impossible de modifier l\'état');
              }
            } catch (error) {
              console.error('Erreur:', error);
              Alert.alert('Erreur', 'Erreur réseau, veuillez réessayer');
            } finally {
              setUpdating(false);
            }
          }
        }
      ]
    );
  };

  // Fonction pour appeler l'éleveur
  const handleCall = () => {
    if (animal.eleveur?.telephone) {
      const phoneNumber = `tel:${animal.eleveur.telephone}`;
      Linking.canOpenURL(phoneNumber)
        .then((supported) => {
          if (supported) {
            Linking.openURL(phoneNumber);
          } else {
            Alert.alert('Erreur', 'Impossible d\'ouvrir l\'application téléphone');
          }
        })
        .catch((err) => console.error('Erreur:', err));
    }
  };

  // Fonction pour ouvrir la localisation
  const handleLocation = () => {
    if (animal.eleveur?.commune) {
      const address = encodeURIComponent(`${animal.eleveur.commune}, ${animal.eleveur.region || 'Cameroun'}`);
      const url = Platform.select({
        ios: `maps://app?q=${address}`,
        android: `geo:0,0?q=${address}`,
      });
      
      Linking.canOpenURL(url)
        .then((supported) => {
          if (supported) {
            Linking.openURL(url);
          } else {
            Alert.alert('Erreur', 'Impossible d\'ouvrir l\'application carte');
          }
        })
        .catch((err) => console.error('Erreur:', err));
    }
  };

  // Fonction pour voir le carnet médical
  const handleViewCarnet = () => {
    navigation.navigate('CarnetMedical', { 
      animalId: animal.id,
      eleveurId: animal.eleveur_id 
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.8}
        >
          <Icon 
            name="arrow-back" 
            size={isTinyDevice ? 20 : isTablet ? 28 : 24} 
            color="#fff" 
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Dossier Animal</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Image de l'animal */}
        <Image 
          source={defaultAnimalImage} 
          style={styles.animalImage}
        />

        {/* Informations principales */}
        <View style={styles.mainInfoCard}>
          <Text style={styles.animalName}>{animal.especeAnimale}</Text>
          
          {animal.codeUnique && (
            <View style={styles.codeContainer}>
              <Icon name="qr-code" size={normalize(18)} color="#2e7d32" />
              <Text style={styles.codeText}>Code: {animal.codeUnique}</Text>
            </View>
          )}

          <View style={styles.infoRow}>
            <Icon name="wc" size={normalize(20)} color="#666" />
            <Text style={styles.infoLabel}>Sexe:</Text>
            <Text style={styles.infoValue}>{animal.sexe === 'M' ? 'Mâle' : 'Femelle'}</Text>
          </View>

          <View style={styles.infoRow}>
            <Icon name="event" size={normalize(20)} color="#666" />
            <Text style={styles.infoLabel}>Ajouté le:</Text>
            <Text style={styles.infoValue}>
              {new Date(animal.created_at).toLocaleDateString('fr-FR')}
            </Text>
          </View>
        </View>

        {/* État de santé */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>État de santé</Text>
          <View style={[
            styles.etatBadgeLarge, 
            { backgroundColor: `${getEtatColor(animal.etat)}15` }
          ]}>
            <View style={[
              styles.etatDotLarge, 
              { backgroundColor: getEtatColor(animal.etat) }
            ]} />
            <Text style={[
              styles.etatTextLarge, 
              { color: getEtatColor(animal.etat) }
            ]}>
              {animal.etat || 'Non défini'}
            </Text>
          </View>

          {/* Boutons pour changer l'état */}
          <Text style={styles.changeEtatLabel}>Modifier l'état:</Text>
          <View style={styles.etatButtonsContainer}>
            <TouchableOpacity 
              style={[styles.etatButton, styles.etatButtonRed]}
              onPress={() => updateEtat('malade')}
              disabled={updating}
            >
              <Text style={styles.etatButtonText}>Malade</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.etatButton, styles.etatButtonOrange]}
              onPress={() => updateEtat('en traitement')}
              disabled={updating}
            >
              <Text style={styles.etatButtonText}>En traitement</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.etatButton, styles.etatButtonGreen]}
              onPress={() => updateEtat('guéri')}
              disabled={updating}
            >
              <Text style={styles.etatButtonText}>Guéri</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Symptômes */}
        {animal.symptome && (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Symptômes observés</Text>
            <View style={styles.symptomeBox}>
              <Icon name="healing" size={normalize(20)} color="#d32f2f" />
              <Text style={styles.symptomeText}>{animal.symptome}</Text>
            </View>
          </View>
        )}

        {/* Informations sur l'éleveur */}
        {animal.eleveur && (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Informations Éleveur</Text>
            
            <View style={styles.eleveurInfoRow}>
              <Icon name="person" size={normalize(22)} color="#2e7d32" />
              <View style={styles.eleveurTextContainer}>
                <Text style={styles.eleveurLabel}>Nom complet</Text>
                <Text style={styles.eleveurValue}>
                  {animal.eleveur.nom} {animal.eleveur.prenom || ''}
                </Text>
              </View>
            </View>

            {animal.eleveur.telephone && (
              <TouchableOpacity 
                style={styles.eleveurInfoRow}
                onPress={handleCall}
              >
                <Icon name="phone" size={normalize(22)} color="#2e7d32" />
                <View style={styles.eleveurTextContainer}>
                  <Text style={styles.eleveurLabel}>Téléphone</Text>
                  <Text style={[styles.eleveurValue, styles.linkText]}>
                    {animal.eleveur.telephone}
                  </Text>
                </View>
              
              </TouchableOpacity>
            )}

            {animal.eleveur.email && (
              <View style={styles.eleveurInfoRow}>
                <Icon name="email" size={normalize(22)} color="#2e7d32" />
                <View style={styles.eleveurTextContainer}>
                  <Text style={styles.eleveurLabel}>Email</Text>
                  <Text style={styles.eleveurValue}>{animal.eleveur.email}</Text>
                </View>
              </View>
            )}

            {(animal.eleveur.commune || animal.eleveur.region) && (
              <TouchableOpacity 
                style={styles.eleveurInfoRow}
                onPress={handleLocation}
              >
                <Icon name="location-on" size={normalize(22)} color="#2e7d32" />
                <View style={styles.eleveurTextContainer}>
                  <Text style={styles.eleveurLabel}>Localisation</Text>
                  <Text style={[styles.eleveurValue, styles.linkText]}>
                    {animal.eleveur.commune}
                    {animal.eleveur.region && ` ${animal.eleveur.region}`}
                  </Text>
                </View>
                
              </TouchableOpacity>
            )}
          </View>
        )}

        

        {/* Actions rapides */}
        <View style={styles.actionButtonsContainer}>
          {animal.eleveur?.telephone && (
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={handleCall}
            >
              <Icon name="phone" size={normalize(28)} color="#2e7d32" />
              <Text style={styles.actionButtonText}>Appeler</Text>
            </TouchableOpacity>
          )}
          
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => navigation.navigate('consultation', { animal })}
          >
            <Icon name="add-circle" size={normalize(28)} color="#2e7d32" />
            <Text style={styles.actionButtonText}>Consulter</Text>
          </TouchableOpacity>

         
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingHorizontal: isTablet ? width * 0.05 : 16,
    paddingVertical: isTinyDevice ? 10 : 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  backButton: {
    backgroundColor: '#2e7d32',
    borderRadius: isTinyDevice ? 18 : isTablet ? 25 : 20,
    width: isTinyDevice ? 36 : isTablet ? 50 : 40,
    height: isTinyDevice ? 36 : isTablet ? 50 : 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholder: {
    width: isTinyDevice ? 36 : isTablet ? 50 : 40,
  },
  headerTitle: {
    fontSize: isTinyDevice ? normalize(18) : isSmallDevice ? normalize(19) : isTablet ? normalize(24) : normalize(20),
    fontWeight: '600',
    color: '#000',
    flex: 1,
    textAlign: 'center',
  },
  content: {
    flex: 1,
  },
  animalImage: {
    width: '100%',
    height: isTablet ? 350 : 250,
    resizeMode: 'cover',
  },
  mainInfoCard: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  animalName: {
    fontSize: normalize(24),
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    textAlign: 'center',
  },
  codeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e8f5e9',
    padding: 10,
    borderRadius: 8,
    marginBottom: 16,
  },
  codeText: {
    fontSize: normalize(16),
    fontWeight: '600',
    color: '#2e7d32',
    marginLeft: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  infoLabel: {
    fontSize: normalize(14),
    color: '#666',
    marginLeft: 12,
    fontWeight: '500',
    flex: 1,
  },
  infoValue: {
    fontSize: normalize(14),
    color: '#333',
    fontWeight: '600',
  },
  sectionCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  sectionTitle: {
    fontSize: normalize(18),
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  etatBadgeLarge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 20,
    marginBottom: 16,
  },
  etatDotLarge: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  etatTextLarge: {
    fontSize: normalize(16),
    fontWeight: 'bold',
  },
  changeEtatLabel: {
    fontSize: normalize(14),
    color: '#666',
    marginBottom: 10,
    fontWeight: '500',
  },
  etatButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  etatButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  etatButtonRed: {
    backgroundColor: '#ffebee',
    borderWidth: 1,
    borderColor: '#d32f2f',
  },
  etatButtonOrange: {
    backgroundColor: '#fff3e0',
    borderWidth: 1,
    borderColor: '#f57c00',
  },
  etatButtonGreen: {
    backgroundColor: '#e8f5e9',
    borderWidth: 1,
    borderColor: '#2e7d32',
  },
  etatButtonText: {
    fontSize: normalize(12),
    fontWeight: '600',
    color: '#333',
  },
  symptomeBox: {
    flexDirection: 'row',
    backgroundColor: '#fff3e0',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#d32f2f',
  },
  symptomeText: {
    fontSize: normalize(14),
    color: '#333',
    marginLeft: 12,
    flex: 1,
    lineHeight: 20,
  },
  eleveurInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  eleveurTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  eleveurLabel: {
    fontSize: normalize(12),
    color: '#999',
    marginBottom: 4,
  },
  eleveurValue: {
    fontSize: normalize(14),
    color: '#333',
    fontWeight: '500',
  },
  linkText: {
    color: 'black',
  },
  carnetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2e7d32',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  carnetButtonText: {
    fontSize: normalize(16),
    fontWeight: 'bold',
    color: '#fff',
    marginHorizontal: 12,
    flex: 1,
    textAlign: 'center',
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginHorizontal: 16,
    marginBottom: 16,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  actionButtonText: {
    fontSize: normalize(12),
    color: '#333',
    marginTop: 8,
    fontWeight: '600',
  },
  bottomPadding: {
    height: 20,
  },
});