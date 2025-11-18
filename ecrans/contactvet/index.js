import { useNavigation, useRoute } from "@react-navigation/native";
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { useTranslation } from "react-i18next";

export function Contactvet() {
  const navigation = useNavigation();
  const route = useRoute();
  const { t } = useTranslation();

  // On récupère le nom envoyé depuis la page Veterinaires
  const { nom } = route.params || { nom: t("contactvet.unknownVet") };
  const { id, pp } = route.params || {};

  return (
    <ScrollView style={styles.container}>
      {/* Haut de page */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={28} color="#000" />
        </TouchableOpacity>
        <View style={styles.profileContainer}>
          <Image
            source={require("../../assets/images/veterinaire.jpeg")}
            style={styles.profileImage}
          />
          {/* Nom dynamique */}
          <Text style={styles.name}>Dr {nom}</Text>
          <Text style={styles.phone}>+237 651 92 06 60</Text>
        </View>
      </View>

      {/* Boutons d'action */}
      <View style={styles.actions}>
        <TouchableOpacity
          onPress={() =>
            navigation.navigate("message", {
              discussionId: id,
              recipientData: {
                id: id,
                nom: nom,
                pp: pp || null,
              },
            })
          }
          style={styles.actionButton}
        >
          <Icon name="message-text" size={28} color="#15803d" />
          <Text style={styles.actionText}>{t("contactvet.message")}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton}>
          <Icon name="phone" size={28} color="#15803d" />
          <Text style={styles.actionText}>{t("contactvet.audio")}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Icon name="video" size={28} color="#15803d" />
          <Text style={styles.actionText}>{t("contactvet.video")}</Text>
        </TouchableOpacity>
      </View>

      {/* Description */}
      <View style={styles.section}>
        <Text style={styles.description}>
          {t("contactvet.description", { name: nom })}
        </Text>
      </View>

      {/* Domaines d'expertise */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          {t("contactvet.expertiseTitle")}
        </Text>
        <Text style={styles.bullet}>{t("contactvet.expertise1")}</Text>
        <Text style={styles.bullet}>{t("contactvet.expertise2")}</Text>
        <Text style={styles.bullet}>{t("contactvet.expertise3")}</Text>
        <Text style={styles.bullet}>{t("contactvet.expertise4")}</Text>
      </View>

      {/* Localisation */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          {t("contactvet.locationTitle")}
        </Text>
        <Text style={styles.text}>{t("contactvet.locationText")}</Text>
      </View>

      {/* Favoris et noter */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.footerItem}>
          <Icon name="heart-outline" size={24} color="#000" />
          <Text style={styles.footerText}>{t("contactvet.addFavorite")}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.footerItem}>
          <Icon name="star-outline" size={24} color="#000" />
          <Text style={styles.footerText}>{t("contactvet.rateMe")}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { alignItems: "center", marginTop: 20, marginBottom: 10 },
  backButton: { position: "absolute", left: 15, top: 10 },
  profileContainer: { alignItems: "center", marginTop: 20 },
  profileImage: {
    width: 90,
    height: 90,
    borderRadius: 45,
    marginBottom: 10,
  },
  name: { fontSize: 18, fontWeight: "bold", color: "#000" },
  phone: { fontSize: 14, color: "#555" },
  actions: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginVertical: 15,
  },
  actionButton: { alignItems: "center" },
  actionText: { marginTop: 5, fontSize: 14, color: "#000" },
  section: {
    backgroundColor: "#f9f9f9",
    padding: 15,
    marginHorizontal: 10,
    marginVertical: 5,
    borderRadius: 8,
  },
  description: {
    fontStyle: "italic",
    fontSize: 14,
    color: "#333",
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 8,
    color: "#000",
  },
  bullet: { fontSize: 14, color: "#333", marginVertical: 2 },
  text: { fontSize: 14, color: "#333" },
  footer: {
    borderTopWidth: 1,
    borderColor: "#eee",
    marginTop: 10,
    paddingVertical: 10,
  },
  footerItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
  },
  footerText: { marginLeft: 10, fontSize: 14, color: "#000" },
});