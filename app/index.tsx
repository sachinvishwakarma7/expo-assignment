import UIButton from "@/components/UIButton";
import Constants from "expo-constants";
import * as Notifications from "expo-notifications";
import { Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, BackHandler, StyleSheet, View } from "react-native";
import { WebView } from "react-native-webview";

export default function WebViewScreen() {
  const router = useRouter();
  const webref = useRef<WebView>(null);

  const [canGoBack, setCanGoBack] = useState(false);
  const [expoPushToken, setExpoPushToken] = useState("");
  const [loading, setLoading] = useState(true);

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });

  //Fetch notification token
  useEffect(() => {
    const registerForPushNotifications = async () => {
      try {
        const { status } = await Notifications.requestPermissionsAsync();
        if (status !== "granted") {
          alert("Permission required for notifications");
          return;
        }

        const tokenData = await Notifications.getExpoPushTokenAsync({
          projectId:
            Constants.expoConfig?.extra?.eas?.projectId ??
            Constants.easConfig?.projectId,
        });

        const token = tokenData.data;
        setExpoPushToken(token);
        console.log("Expo Push Token:", token);
      } catch (error) {
        console.log("Error fetching push token:", error);
      }
    };

    registerForPushNotifications();
  }, []);

  //Example: Use token in your notification request
  const sendNotification = async (msg: string) => {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "App Notification",
        body: msg,
        data: { openVideo: true, token: expoPushToken },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 3,
      },
    });
  };

  //handle tap on notification
  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener(
      (resp) => {
        const open = resp.notification.request.content.data.openVideo;
        if (open) router.push("/video");
      }
    );
    return () => sub.remove();
  }, []);

  //web view goBack
  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        if (canGoBack) {
          webref.current?.goBack();
          return true; // prevent app exit
        }
        return false; // allow screen to go back
      }
    );

    return () => backHandler.remove();
  }, [canGoBack]);

  return (
    <View style={styles.container}>
      <StatusBar style="dark" translucent backgroundColor="transparent" />
      <Stack.Screen options={{ title: "WebView" }} />
      {loading && (
        <View style={styles.loader}>
          <ActivityIndicator size="large" />
        </View>
      )}
      <WebView
        ref={webref}
        onLoadStart={() => setLoading(true)}
        onNavigationStateChange={(navState) => setCanGoBack(navState.canGoBack)}
        source={{ uri: "https://fakestoreapi.com" }}
        onLoadEnd={() => {
          setLoading(false);
          sendNotification("Webpage Loaded Successfully!");
        }}
        style={styles.webView}
      />

      <View style={styles.actionRow}>
        <UIButton
          title="Send Notification A"
          onPress={() => sendNotification("You clicked Button A!")}
        />
        <UIButton
          title="Send Notification B"
          onPress={() => sendNotification("Button B triggered a message!")}
        />
        <UIButton
          title="Go to Video Player"
          onPress={() => router.push("/video")}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  webView: {
    flex: 1,
  },
  actionRow: {
    padding: 10,
    paddingBottom: 20,
    backgroundColor: "white",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 8,
  },
  loader: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    zIndex: 1,
  },
});
