import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  StatusBar,
  SafeAreaView,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import { Platform } from 'react-native';

export function Notifications() {
  const navigation = useNavigation();
  const [searchText, setSearchText] = useState('');

  // Données des notifications
  const notifications = [
    {
      id: 1,
      title: "Votre collier numéro 17 est déjà à moins 20% de batterie, pensez à le recharger..........",
      isNew: true,
    },
    {
      id: 2,
      title: "Votre collier numéro 17 est déjà à moins 20% de batterie, pensez à le recharger..........",
      isNew: true,
    },
    {
      id: 3,
      title: "Votre collier numéro 17 est déjà à moins 20% de batterie, pensez à le recharger..........",
      isNew: false,
    },
    {
      id: 4,
      title: "Votre collier numéro 17 est déjà à moins 20% de batterie, pensez à le recharger..........",
      isNew: false,
    },
    {
      id: 5,
      title: "Votre collier numéro 17 est déjà à moins 20% de batterie, pensez à le recharger..........",
      isNew: true,
    },
  ];

  const handleDeleteNotification = (id) => {
    console.log(`Suppression notification ${id}`);
    // Ici vous pouvez implémenter la logique de suppression
  };

  const filteredNotifications = notifications.filter(notification =>
    notification.title.toLowerCase().includes(searchText.toLowerCase())
  );

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <MaterialIcons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          
          <Text style={styles.headerTitle}>Notifications</Text>
          
          <TouchableOpacity onPress={() => navigation.navigate('paramnotif')} style={styles.settingsButton}>
            <MaterialIcons name="settings" size={24} color="#0a7b46" />
          </TouchableOpacity>
        </View>

        {/* Barre de recherche */}
        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <MaterialIcons name="search" size={20} color="#999" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Rechercher"
              placeholderTextColor="#999"
              value={searchText}
              onChangeText={setSearchText}
            />
          </View>
          <TouchableOpacity style={styles.filterButton}>
            <MaterialIcons name="tune" size={20} color="#666" />
          </TouchableOpacity>
        </View>

        {/* Section Nouveau */}
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionTitle}>Nouveau</Text>
          
          {/* Liste des notifications */}
          <View style={styles.notificationsList}>
            {filteredNotifications.map((notification) => (
              <View key={notification.id} style={styles.notificationItem}>
                <View style={styles.notificationContent}>
                  {/* Avatar/Icône */}
                  <View style={styles.avatarContainer}>
                    <View style={[
                      styles.avatar, 
                      notification.isNew ? styles.newNotificationAvatar : styles.oldNotificationAvatar
                    ]}>
                      <MaterialIcons 
                        name="battery-alert" 
                        size={20} 
                        color={notification.isNew ? "red" : "#999"} 
                      />
                    </View>
                  </View>

                  {/* Contenu texte */}
                  <View style={styles.textContainer}>
                    <Text style={[
                      styles.notificationText,
                      notification.isNew ? styles.newNotificationText : styles.oldNotificationText
                    ]}>
                      {notification.title}
                    </Text>
                  </View>

                  {/* Bouton supprimer */}
                  <TouchableOpacity 
                    style={styles.deleteButton}
                    onPress={() => handleDeleteNotification(notification.id)}
                  >
                    <View style={styles.deleteButtonCircle}>
                      <MaterialIcons name="close" size={16} color="#fff" />
                    </View>
                  </TouchableOpacity>
                </View>
                
                {/* Indicateur de nouvelle notification */}
                {notification.isNew && <View style={styles.newIndicator} />}
              </View>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f5f5f5',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0, // 👈 Ajouté pour Android
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
    backgroundColor: "#0a7b46",
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 16,
  },
  settingsButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 25,
    paddingHorizontal: 16,
    height: 45,
    marginRight: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#000',
    paddingVertical: 0,
  },
  filterButton: {
    width: 45,
    height: 45,
    borderRadius: 25,
    backgroundColor: '#f8f9fa',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginTop: 20,
    marginBottom: 16,
    marginLeft: 16,
  },
  notificationsList: {
    paddingHorizontal: 16,
  },
  notificationItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    padding: 16,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    position: 'relative',
    overflow: 'visible',
  },
  notificationContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  avatarContainer: {
    marginRight: 12,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  newNotificationAvatar: {
    backgroundColor: '#E8F5E8',
  },
  oldNotificationAvatar: {
    backgroundColor: '#f5f5f5',
  },
  textContainer: {
    flex: 1,
    marginRight: 8,
  },
  notificationText: {
    fontSize: 14,
    lineHeight: 20,
  },
  newNotificationText: {
    color: '#000',
    fontWeight: '500',
  },
  oldNotificationText: {
    color: '#666',
    fontWeight: '400',
  },
  deleteButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButtonCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  newIndicator: {
    position: 'absolute',
    left: -6,
    top: '50%',
    marginTop: -6,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "red",
  },
});