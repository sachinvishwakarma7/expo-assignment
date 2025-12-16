import { AVPlaybackStatus, ResizeMode, Video } from "expo-av";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useRef, useState } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";

export default function VideoScreen() {
  const videoRef = useRef<Video>(null);
  const { width } = useWindowDimensions();

  const [status, setStatus] = useState<AVPlaybackStatus | null>(null);
  const [isMuted, setIsMuted] = useState(false);

  const togglePlayPause = async () => {
    if (!videoRef.current) return;
    if (status && "isPlaying" in status && status.isPlaying) {
      await videoRef.current.pauseAsync();
    } else {
      await videoRef.current.playAsync();
    }
  };

  const skip = async (seconds: number) => {
    if (!videoRef.current || !status) return;
    if (!("positionMillis" in status)) return;
    const newPosition = Math.max(
      0,
      (status.positionMillis || 0) + seconds * 1000
    );
    await videoRef.current.setPositionAsync(newPosition);
  };

  const toggleMute = async () => {
    if (!videoRef.current) return;
    await videoRef.current.setIsMutedAsync(!isMuted);
    setIsMuted(!isMuted);
  };

  const enterFullscreen = async () => {
    if (!videoRef.current) return;
    await videoRef.current.presentFullscreenPlayer();
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" translucent backgroundColor="transparent" />
      <Stack.Screen options={{ title: "Video Player" }} />
      <Video
        ref={videoRef}
        source={{ uri: "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8" }}
        style={{ width, height: 280 }}
        useNativeControls={true}
        resizeMode={ResizeMode.CONTAIN}
        onPlaybackStatusUpdate={(s) => setStatus(s)}
        shouldPlay
      />

      {/* --- Main Controls --- */}
      <View style={styles.controls}>
        <ControlButton title="⏪ -10s" onPress={() => skip(-10)} />
        <ControlButton
          title={
            status && "isPlaying" in status && status.isPlaying
              ? "⏸ Pause"
              : "▶️ Play"
          }
          onPress={togglePlayPause}
        />
        <ControlButton title="+10s ⏩" onPress={() => skip(10)} />
      </View>

      {/* --- Bottom Controls --- */}
      <View style={styles.bottomControls}>
        <ControlButton
          title={isMuted ? "🔈 Unmute" : "🔇 Mute"}
          onPress={toggleMute}
        />
        <ControlButton title="⛶ Fullscreen" onPress={enterFullscreen} />
      </View>
    </View>
  );
}

const ControlButton = ({
  title,
  onPress,
}: {
  title: string;
  onPress: () => void;
}) => (
  <TouchableOpacity style={styles.btn} onPress={onPress}>
    <Text style={styles.btnText}>{title}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000", justifyContent: "center" },
  controls: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingTop: 20,
  },
  bottomControls: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    paddingVertical: 15,
  },
  btn: {
    backgroundColor: "rgba(255,255,255,0.3)",
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 8,
  },
  btnText: { color: "#fff", fontSize: 15, fontWeight: "600" },
});
