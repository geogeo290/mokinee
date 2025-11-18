import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  Dimensions,
  Image,
  Modal,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTranslation } from 'react-i18next';

const {width, height} = Dimensions.get('window');


export function Localisation()  {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const [showAlert, setShowAlert] = useState(true);

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="white" barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <View style={styles.backButtonCircle}>
            <Icon name="arrow-back" size={24} color="white" />
          </View>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('localisation.title')}</Text>
      </View>

      {/* Map Image */}
      <View style={styles.mapContainer}>
        <Image 
          source={require('../../assets/images/ma.jpeg')} 
          style={styles.mapImage}
          resizeMode="cover"
        />
      </View>

      {/* Bottom Card */}
      <View style={styles.bottomCard}>
        <View style={styles.markerInfo}>
          <View style={styles.redMarkerIcon}>
            <View style={styles.markerIconPin} />
          </View>
          <View style={styles.markerText}>
            <Text style={styles.locationTitle}>
              {t('localisation.location.region')}
            </Text>
            <Text style={styles.locationSubtitle}>
              {t('localisation.location.city')}
            </Text>
          </View>
        </View>
      </View>

      {/* Modal d'alerte */}
      <Modal
        visible={showAlert}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowAlert(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Icon 
              name="location-off" 
              size={60} 
              color="#D32F2F" 
              style={{ marginBottom: 20 }} 
            />
            <Text style={styles.modalTitle}>
              {t('localisation.alert.title')}
            </Text>
            <Text style={styles.modalMessage}>
              {t('localisation.alert.message')}
            </Text>
            <TouchableOpacity
              style={styles.okButton}
              onPress={() => setShowAlert(false)}
            >
              <Text style={styles.okButtonText}>
                {t('localisation.alert.button')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 50,
    paddingBottom: 15,
    paddingHorizontal: 20,
    backgroundColor: 'white',
    zIndex: 1000,
  },
  backButton: {
    marginRight: 15,
  },
  backButtonCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2E7D32',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: 'black',
  },
  mapContainer: {
    flex: 1,
  },
  mapImage: {
    width: '100%',
    height: '100%',
  },
  // Styles pour le modal d'alerte
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 30,
    width: width * 0.85,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000',
    marginBottom: 15,
    textAlign: 'center',
  },
  modalMessage: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 25,
  },
  okButton: {
    backgroundColor: '#2E7D32',
    paddingHorizontal: 40,
    paddingVertical: 12,
    borderRadius: 25,
    width: '50%',
    alignItems: 'center',
  },
  okButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  bottomCard: {
    position: 'absolute',
    bottom: 20,
    left: 30,
    right: 60,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  markerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  redMarkerIcon: {
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  markerIconPin: {
    width: 24,
    height: 24,
    backgroundColor: '#DC143C',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'white',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 3,
  },
  markerText: {
    flex: 1,
  },
  locationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: 'black',
    marginBottom: 2,
  },
  locationSubtitle: {
    fontSize: 14,
    color: '#666',
  },
});