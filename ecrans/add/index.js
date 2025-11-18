import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  StatusBar,
  TextInput,
  Dimensions,
  Platform,
} from 'react-native';
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useTranslation } from "react-i18next";

const { width, height } = Dimensions.get('window');
const isSmallDevice = width < 360;
const isTablet = width > 768;

export function Add() {
  const { t } = useTranslation();
  const [collierNumber, setCollierNumber] = useState('');
  const [selectedType, setSelectedType] = useState('nouveau'); 
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialCommunityIcons name="arrow-left" size={isSmallDevice ? 20 : 24} color="#fff" />
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>{t("add_screen.title")}</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Input Field */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            placeholder={t("add_screen.placeholder")}
            value={collierNumber}
            onChangeText={setCollierNumber}
            placeholderTextColor="#CCCCCC"
          />
        </View>

        {/* Buttons */}
        <View style={styles.buttonsContainer}>
          <TouchableOpacity 
            style={[
              styles.button, 
              styles.nouveauButton,
              selectedType === 'nouveau' && styles.selectedButton
            ]}
            onPress={() => navigation.navigate('info')} 
          >
            <Text style={[
              styles.buttonText, 
              styles.nouveauButtonText,
              selectedType === 'nouveau' && styles.selectedButtonText
            ]}>
              {t("add_screen.new")}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[
              styles.button, 
              styles.ancienButton,
              selectedType === 'ancien' && styles.selectedAncienButton
            ]}
            onPress={() => setSelectedType('ancien')}
          >
            <Text style={[
              styles.buttonText, 
              styles.ancienButtonText,
              selectedType === 'ancien' && styles.selectedAncienButtonText
            ]}>
              {t("add_screen.old")}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};
