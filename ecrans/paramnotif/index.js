import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  StyleSheet,
  StatusBar,
  SafeAreaView,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import { Platform } from 'react-native';
import { useTranslation } from 'react-i18next';

export function Paramnotif() {
  const navigation = useNavigation();
  const { t } = useTranslation();
  
  // États pour les switches
  const [soundMessages, setSoundMessages] = useState(false);
  const [reminders, setReminders] = useState(false);
  const [importantNotifications, setImportantNotifications] = useState(false);
  const [reactionNotifications, setReactionNotifications] = useState(false);

  const settingsData = [
    {
      id: 1,
      title: t('paramnotif.soundMessages.title'),
      subtitle: t('paramnotif.soundMessages.subtitle'),
      value: soundMessages,
      onChange: setSoundMessages,
      hasSwitch: true,
    },
    {
      id: 2,
      title: t('paramnotif.reminders.title'),
      subtitle: t('paramnotif.reminders.subtitle'),
      value: reminders,
      onChange: setReminders,
      hasSwitch: true,
    },
    {
      id: 3,
      title: t('paramnotif.importantNotifications.title'),
      subtitle: t('paramnotif.importantNotifications.subtitle'),
      value: importantNotifications,
      onChange: setImportantNotifications,
      hasSwitch: true,
    },
    {
      id: 4,
      title: t('paramnotif.reactionNotifications.title'),
      subtitle: t('paramnotif.reactionNotifications.subtitle'),
      value: reactionNotifications,
      onChange: setReactionNotifications,
      hasSwitch: true,
    },
  ];

  const callSettings = [
    {
      id: 1,
      title: t('paramnotif.calls.title'),
      isSection: true,
    },
    {
      id: 2,
      title: t('paramnotif.calls.ringtone.title'),
      subtitle: t('paramnotif.calls.ringtone.subtitle'),
      hasArrow: false,
    },
    {
      id: 3,
      title: t('paramnotif.calls.vibrate.title'),
      subtitle: t('paramnotif.calls.vibrate.subtitle'),
      hasArrow: false,
    },
  ];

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
          
          <Text style={styles.headerTitle}>{t('paramnotif.title')}</Text>
          
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Settings avec switches */}
          <View style={styles.settingsContainer}>
            {settingsData.map((setting) => (
              <View key={setting.id} style={styles.settingItem}>
                <View style={styles.settingContent}>
                  <Text style={styles.settingTitle}>{setting.title}</Text>
                  <Text style={styles.settingSubtitle}>{setting.subtitle}</Text>
                </View>
                <Switch
                  value={setting.value}
                  onValueChange={setting.onChange}
                  trackColor={{ 
                    false: '#E5E5E5', 
                    true: '#E8F5E8' 
                  }}
                  thumbColor={setting.value ? '#4CAF50' : '#f4f3f4'}
                  style={styles.switch}
                />
              </View>
            ))}
          </View>

          {/* Section Appels */}
          <View style={styles.callSection}>
            <Text style={styles.sectionTitle}>{t('paramnotif.calls.title')}</Text>
            
            <View style={styles.callSettingsContainer}>
              <TouchableOpacity style={styles.callSettingItem}>
                <View>
                  <Text style={styles.callSettingTitle}>{t('paramnotif.calls.ringtone.title')}</Text>
                  <Text style={styles.callSettingSubtitle}>{t('paramnotif.calls.ringtone.subtitle')}</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity style={styles.callSettingItem}>
                <View>
                  <Text style={styles.callSettingTitle}>{t('paramnotif.calls.vibrate.title')}</Text>
                  <Text style={styles.callSettingSubtitle}>{t('paramnotif.calls.vibrate.subtitle')}</Text>
                </View>
              </TouchableOpacity>
            </View>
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
  headerSpacer: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  settingsContainer: {
    backgroundColor: '#fff',
    marginTop: 1,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#f0f0f0',
  },
  settingContent: {
    flex: 1,
    marginRight: 16,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  settingSubtitle: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  switch: {
    transform: [{ scaleX: 0.9 }, { scaleY: 0.9 }],
  },
  callSection: {
    marginTop: 32,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginLeft: 20,
    marginBottom: 8,
  },
  callSettingsContainer: {
    backgroundColor: '#fff',
  },
  callSettingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#f0f0f0',
  },
  callSettingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 2,
  },
  callSettingSubtitle: {
    fontSize: 14,
    color: '#666',
  },
});