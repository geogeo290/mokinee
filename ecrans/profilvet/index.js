import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  StatusBar,
  Modal,
  Switch,
  Alert,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { BallIndicator } from "react-native-indicators";
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import { useUserStore } from '../../store';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next'; // Import du hook de traduction
import axios from 'axios';
import { API_URL } from '@env';
import { Platform } from 'react-native';

export function Profilvet() {
  const navigation = useNavigation();
  const { t } = useTranslation(); // Initialisation de la traduction
  const { user, token, setUser } = useUserStore();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [isPhotoSaving, setIsPhotoSaving] = useState(false);
  const [selectedImageUri, setSelectedImageUri] = useState(null);

  // Définir l'URL de la photo de profil
  const photoUrl = user?.photo_url ? `${API_URL}/${user.photo_url}` : null;
  const defaultProfileImage = require('../../assets/images/veterinaire.jpeg');

  const handleLogoutClick = () => {
    setShowLogoutModal(true);
  };

  const handleLogout = () => {
    console.log("Utilisateur déconnecté");
    setShowLogoutModal(false);
    navigation.navigate('connexion');
  };

  const handleCancelLogout = () => {
    setShowLogoutModal(false);
  };

  const handleChoosePhoto = () => {
    Alert.alert(
      t('profilvet.photoModal.title'),
      t('profilvet.photoModal.subtitle'),
      [
        {
          text: t('profilvet.photoModal.takePhoto'),
          onPress: () => launchCamera({ mediaType: 'photo', quality: 0.7, includeBase64: false }, handleImagePickerResponse),
        },
        {
          text: t('profilvet.photoModal.chooseGallery'),
          onPress: () => launchImageLibrary({ mediaType: 'photo', quality: 0.7, includeBase64: false }, handleImagePickerResponse),
        },
        {
          text: t('profilvet.photoModal.cancel'),
          style: "cancel"
        }
      ],
      { cancelable: true }
    );
  };

  const handleImagePickerResponse = (response) => {
    if (response.didCancel) {
      console.log('User cancelled image picker');
      return;
    }
    if (response.errorMessage) {
      console.log('ImagePicker Error: ', response.errorMessage);
      Alert.alert(t('profilvet.photoMessages.error'), t('profilvet.photoMessages.cannotSelect'));
      return;
    }
    if (response.assets && response.assets.length > 0) {
      const selectedImage = response.assets[0];
      setSelectedImageUri(selectedImage.uri); // Affiche la prévisualisation
      uploadPhoto(selectedImage); // Déclenche l'envoi de l'image
    }
  };

  const uploadPhoto = async (image) => {
    setIsPhotoSaving(true);
    const formData = new FormData();
    formData.append('id', user.id);
    formData.append('pp', {
      uri: image.uri,
      type: image.type || 'image/jpeg',
      name: image.fileName || `profile_${user.id}_${Date.now()}.jpg`,
    });

    try {
      const response = await axios.post(`${API_URL}/profil/update`, formData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.statut === 200) {
        setUser({
          ...user,
          photo_url: response.data.photo_url
        });
        Alert.alert(t('profilvet.photoMessages.success'), t('profilvet.photoMessages.updated'));
      } else {
        Alert.alert(t('profilvet.photoMessages.error'), response.data.message || t('profilvet.photoMessages.updateFailed'));
        setSelectedImageUri(null); // Réinitialiser la photo
      }
    } catch (error) {
      console.error("Erreur de l'API lors de l'upload:", error.response ? error.response.data : error.message);
      Alert.alert(t('profilvet.photoMessages.error'), t('profilvet.photoMessages.cannotSave'));
      setSelectedImageUri(null); // Réinitialiser la photo
    } finally {
      setIsPhotoSaving(false);
    }
  };

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <MaterialIcons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('profilvet.title')}</Text>
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Profile Section */}
          <View style={styles.profileSection}>
            <View style={styles.profileImageContainer}>
              <Image
                source={selectedImageUri ? { uri: selectedImageUri } : (photoUrl ? { uri: photoUrl } : defaultProfileImage)}
                style={styles.profileImage}
              />
              <TouchableOpacity style={styles.editButton} onPress={handleChoosePhoto} disabled={isPhotoSaving}>
                {isPhotoSaving ? (
                  <BallIndicator color="#fff" size={16} />
                ) : (
                  <MaterialCommunityIcons name="camera" size={16} color="#fff" />
                )}
              </TouchableOpacity>
            </View>
            <Text style={styles.userName}>{user?.nom},{user?.statut}</Text>
          </View>

          {/* Account Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{t('profilvet.sections.account.title')}</Text>
            </View>
            <View style={styles.sectionContent}>
              <TouchableOpacity onPress={()=>navigation.navigate('editervet')} style={styles.menuItem}>
                <MaterialIcons name="person" size={24} color="#666" />
                <Text style={styles.menuText}>{t('profilvet.sections.account.myProfile')}</Text>
                <MaterialIcons name="chevron-right" size={24} color="#ccc" />
              </TouchableOpacity>

              <TouchableOpacity onPress={()=>navigation.navigate('mescarnets')} style={[styles.menuItem, styles.borderBottom]}>
                <MaterialIcons name="settings" size={24} color="#666" />
                <Text style={styles.menuText}>{t('profilvet.sections.account.myConsultations')}</Text>
                <MaterialIcons name="chevron-right" size={24} color="#ccc" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Preferences Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{t('profilvet.sections.preferences.title')}</Text>
            </View>
            <View style={styles.sectionContent}>
              <TouchableOpacity onPress={()=>navigation.navigate('paramnotif')} style={[styles.menuItem, styles.borderBottom]}>
                <MaterialIcons name="notifications" size={24} color="#666" />
                <Text style={styles.menuText}>{t('profilvet.sections.preferences.notifications')}</Text>
                <MaterialIcons name="chevron-right" size={24} color="#ccc" />
              </TouchableOpacity>

              <View style={styles.menuItem}>
                <MaterialIcons name="dark-mode" size={24} color="#666" />
                <Text style={styles.menuText}>{t('profilvet.sections.preferences.darkMode')}</Text>
                <Switch
                  value={darkMode}
                  onValueChange={setDarkMode}
                  trackColor={{ false: '#E0E0E0', true: '#4CAF50' }}
                  thumbColor={darkMode ? '#fff' : '#fff'}
                />
              </View>
            </View>
          </View>

          {/* Autres Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{t('profilvet.sections.others.title')}</Text>
            </View>
            <View style={styles.sectionContent}>
              <TouchableOpacity style={styles.menuItem}>
                <MaterialIcons name="book" size={24} color="#666" />
                <Text style={styles.menuText}>{t('profilvet.sections.others.userGuide')}</Text>
                <MaterialIcons name="chevron-right" size={24} color="#ccc" />
              </TouchableOpacity>

              <TouchableOpacity onPress={()=>navigation.navigate('services')} style={[styles.menuItem, styles.borderBottom]}>
                <MaterialIcons name="support-agent" size={24} color="#666" />
                <Text style={styles.menuText}>{t('profilvet.sections.others.customerService')}</Text>
                <MaterialIcons name="chevron-right" size={24} color="#ccc" />
              </TouchableOpacity>

              <TouchableOpacity onPress={()=>navigation.navigate('policy')} style={styles.menuItem}>
                <MaterialIcons name="privacy-tip" size={24} color="#666" />
                <Text style={styles.menuText}>{t('profilvet.sections.others.privacyPolicy')}</Text>
                <MaterialIcons name="chevron-right" size={24} color="#ccc" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Logout Button */}
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogoutClick}>
            <MaterialIcons name="logout" size={24} color="#F44336" />
            <Text style={styles.logoutText}>{t('profilvet.logout.button')}</Text>
          </TouchableOpacity>

          <View style={styles.bottomSpacing} />
        </ScrollView>

        {/* Logout Modal */}
        <Modal
          visible={showLogoutModal}
          transparent={true}
          animationType="fade"
          onRequestClose={handleCancelLogout}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <MaterialIcons name="warning" size={32} color="#F44336" />
                <Text style={styles.modalTitle}>{t('profilvet.logout.modalTitle')}</Text>
              </View>
              
              <Text style={styles.modalMessage}>
                {t('profilvet.logout.modalMessage')}
              </Text>
              
              <View style={styles.modalButtons}>
                <TouchableOpacity 
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={handleCancelLogout}
                >
                  <Text style={styles.cancelButtonText}>{t('profilvet.logout.cancel')}</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.modalButton, styles.logoutModalButton]}
                  onPress={handleLogout}
                >
                  <Text style={styles.logoutButtonText}>{t('profilvet.logout.confirm')}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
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
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1e7c21ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },
  scrollView: {
    flex: 1,
  },
  profileSection: {
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 20,
  },
  profileImageContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  profileImage: {
    width: 96,
    height: 96,
    borderRadius: 48,
  },
  editButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
  },
  userName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  animalCount: {
    fontSize: 16,
    color: '#666',
  },
  section: {
    marginTop: 16,
  },
  sectionHeader: {
    backgroundColor: '#E8F5E8',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  sectionContent: {
    backgroundColor: '#fff',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  borderBottom: {
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    color: '#000',
    marginLeft: 16,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 24,
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
  },
  logoutText: {
    fontSize: 16,
    color: '#F44336',
    marginLeft: 16,
    fontWeight: '500',
  },
  bottomSpacing: {
    height: 32,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 8,
  },
  modalMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  logoutModalButton: {
    backgroundColor: '#F44336',
  },
  logoutButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '500',
  },
});