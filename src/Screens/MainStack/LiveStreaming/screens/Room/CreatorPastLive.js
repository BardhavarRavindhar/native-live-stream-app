import {
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useState, useEffect, useRef, useCallback} from 'react';
import Video from 'react-native-video';
import colors from '../../../../../styles/colors';
import Icons from 'react-native-vector-icons/Ionicons';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {moderateScale} from '../../../../../styles/responsiveSize';

const CreatorPastLive = ({route, navigation}) => {
  const {data} = route.params;
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const sortedVideoUrls =
    data &&
    data.length > 0 &&
    data.sort((a, b) => {
      const keyA = Object.keys(a)[0];
      const keyB = Object.keys(b)[0];
      const numA = parseInt(keyA.replace('url', ''), 10);
      const numB = parseInt(keyB.replace('url', ''), 10);
      return numA - numB;
    });

  const onEnd = () => {
    if (currentVideoIndex < sortedVideoUrls.length - 1) {
      setLoading(true);
      setCurrentVideoIndex(prevIndex => prevIndex + 1);
    } else {
      navigation.goBack();
    }
  };

  const onLoadStart = () => {
    setLoading(true);
  };

  const onLoad = () => {
    setLoading(false);
  };

  const onBuffer = ({isBuffering}) => {
    setLoading(isBuffering);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={{
          position: 'absolute',
          zIndex: 1,
          paddingHorizontal: 10,
          top: insets.top + moderateScale(14),
        }}
        onPress={() => navigation.goBack()}>
        <Icons
          name="chevron-back-outline"
          color={colors.themeColor}
          size={26}
        />
      </TouchableOpacity>

      <Video
        source={{uri: Object.values(sortedVideoUrls[currentVideoIndex])[0]}}
        style={styles.video}
        resizeMode="cover"
        onBuffer={onBuffer}
        onLoadStart={onLoadStart}
        onLoad={onLoad}
        onEnd={onEnd}
        repeat={false}
        controls={true}
      />

      {loading && (
        <View style={styles.loaderOverlay}>
          <ActivityIndicator size={'large'} color={colors.themeColor} />
        </View>
      )}
    </View>
  );
};

export default CreatorPastLive;

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%',
    position: 'relative',
    backgroundColor: 'black',
  },
  video: {
    width: '100%',
    height: '100%',
  },

  loaderOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
});
