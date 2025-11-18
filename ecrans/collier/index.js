import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Modal,
  TextInput,
  Dimensions,
  Platform,
} from 'react-native';
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useTranslation } from "react-i18next";

export function MesColliers() {
  const { t } = useTranslation();
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCollierNumber, setNewCollierNumber] = useState('');
  const navigation = useNavigation();
  const { width } = Dimensions.get('window');

  const collierData = [];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          activeOpacity={0.8}
        >
          <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>{t("mesColliers.title")}</Text>

        <TouchableOpacity
          style={styles.headerAddButton}
          onPress={() => setShowAddModal(true)}
        >
          <Text style={styles.headerAddText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Content - Message d'état vide */}
      <View style={styles.emptyStateContainer}>
        <MaterialIcons name="link-off" size={80} color="#D32F2F" />
        <Text style={styles.emptyStateTitle}>
          {t("mesColliers.emptyState.title")}
        </Text>
        <Text style={styles.emptyStateMessage}>
          {t("mesColliers.emptyState.message")}
        </Text>
        <TouchableOpacity
          style={styles.addCollarButton}
          onPress={() => setShowAddModal(true)}
        >
          <Text style={styles.addCollarButtonText}>
            {t("mesColliers.emptyState.addButton")}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Modal */}
      <Modal
        visible={showAddModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>

            <View style={styles.inputContainer}>
              <Text style={styles.inputIcon}>#</Text>

              <TextInput
                style={styles.textInput}
                placeholder={t("mesColliers.add_collar_placeholder")}
                value={newCollierNumber}
                onChangeText={setNewCollierNumber}
                placeholderTextColor="#999999"
              />
            </View>

            <TouchableOpacity
              style={styles.addButton2}
              onPress={() => {
                console.log('Nouveau collier:', newCollierNumber);
                setNewCollierNumber('');
                setShowAddModal(false);
              }}
            >
              <Text style={styles.addButtonText2}>
                {t("mesColliers.add")}
              </Text>
            </TouchableOpacity>

          </View>
        </View>
      </Modal>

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
    paddingVertical: 12,
    paddingHorizontal: 15,
    backgroundColor: '#FFFFFF',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#0a7b46',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#000000' },
  headerAddButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#0a7b46',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerAddText: { color: '#FFFFFF', fontSize: 22, fontWeight: 'bold' },
  
  // Styles pour l'état vide
  emptyStateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    marginTop: -100,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000',
    marginTop: 20,
    marginBottom: 10,
    textAlign: 'center',
  },
  emptyStateMessage: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 30,
  },
  addCollarButton: {
    backgroundColor: '#0a7b46',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    elevation: 3,
  },
  addCollarButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 20,
    width: '90%',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#CCCCCC',
    borderRadius: 10,
    paddingHorizontal: 10,
    marginBottom: 20,
  },
  inputIcon: { fontSize: 18, color: '#999999', marginRight: 8 },
  textInput: { flex: 1, fontSize: 16, color: '#000000' },
  addButton2: {
    backgroundColor: '#0a7b46',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  addButtonText2: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
});