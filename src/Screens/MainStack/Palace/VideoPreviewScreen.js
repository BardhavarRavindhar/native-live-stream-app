import {
  Button,
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useRef, useState} from 'react';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import Video from 'react-native-video';
import colors from '../../../styles/colors';
import {moderateScale} from '../../../styles/responsiveSize';
import Icons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Orientation from 'react-native-orientation-locker';
const {height, width} = Dimensions.get('window');

const VideoPreviewScreen = ({route}) => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const {video} = route.params;
  const videoPlayer = useRef();
  const [isFullScreen, setIsFullScreen] = useState(false);

  // console.log('video', video);
  const goFullScreen = () => {
    if (videoPlayer.current) {
      Orientation.lockToLandscape();
      videoPlayer.current.presentFullscreenPlayer();
      setIsFullScreen(true);
    }
  };

  const exitFullScreen = () => {
    Orientation.unlockAllOrientations();
    videoPlayer.current.dismissFullscreenPlayer();
    setIsFullScreen(false);
  };

  const onFullscreenPlayerWillDismiss = () => {
    Orientation.unlockAllOrientations();
    setIsFullScreen(false);
  };

  const onPressBack = () => {
    navigation.goBack();
    onFullscreenPlayerWillDismiss();
  };
  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={onPressBack}
        style={{
          position: 'absolute',
          left: insets.left,
          top: insets.top,
          padding: moderateScale(8),
          zIndex: 10,
        }}>
        <Icons
          name="chevron-back-outline"
          color={colors.themeColor}
          size={26}
        />
      </TouchableOpacity>

      <Video
        ref={ref => (videoPlayer.current = ref)}
        source={{
          uri: video,
        }}
        paused={false}
        style={{
          ...StyleSheet.absoluteFill,
        }}
        onFullscreenPlayerWillDismiss={onFullscreenPlayerWillDismiss}
        repeat={true}
        resizeMode="contain"
      />
      <View
        style={{
          position: 'absolute',
          bottom: insets.bottom,
          right: insets.right,
          padding: moderateScale(8),
          zIndex: 10,
        }}>
        {isFullScreen ? (
          <MaterialIcons
            name="fullscreen-exit"
            color={colors.themeColor}
            size={26}
            onPress={exitFullScreen}
          />
        ) : (
          <MaterialIcons
            name="fullscreen"
            color={colors.themeColor}
            size={26}
            onPress={goFullScreen}
          />
        )}
      </View>
    </View>
  );
};

export default VideoPreviewScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  video: {
    width: '100%',
    height: '100%',
  },
});
