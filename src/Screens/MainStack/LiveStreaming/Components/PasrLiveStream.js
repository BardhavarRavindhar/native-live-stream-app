import {ActivityIndicator, StyleSheet, View} from 'react-native';
import React, {useState} from 'react';
import Video from 'react-native-video';
import {useStream} from '../context/StreamContext';
import colors from '../../../../styles/colors';

const PastLiveStream = ({videoURLS, isPastCreator}) => {
  const {pastStream} = useStream();
  const [loading, setLoading] = useState(true);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const sortedVideoUrls =
    videoURLS &&
    videoURLS.length > 0 &&
    videoURLS.sort((a, b) => {
      const keyA = Object.keys(a)[0];
      const keyB = Object.keys(b)[0];
      const numA = parseInt(keyA.replace('url', ''), 10);
      const numB = parseInt(keyB.replace('url', ''), 10);
      return numA - numB;
    });

  const sortedPastUrls =
    pastStream &&
    pastStream.length > 0 &&
    pastStream.sort((a, b) => {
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
    }
  };
  const onPastEnd = () => {
    if (currentVideoIndex < sortedPastUrls.length - 1) {
      setLoading(true);
      setCurrentVideoIndex(prevIndex => prevIndex + 1);
    }
  };

  const onLoadStart = () => {
    setLoading(true);
  };

  const onLoad = data => {
    setLoading(false);
  };
  const onBuffer = ({isBuffering}) => {
    // console.log('isBuffering', isBuffering);
    setLoading(isBuffering);
  };

  return (
    <View style={[styles.container, {height: '50%'}]}>
      {isPastCreator ? (
        <Video
          source={{uri: Object.values(sortedVideoUrls[currentVideoIndex])[0]}}
          style={styles.video}
          resizeMode="cover"
          onBuffer={onBuffer}
          onLoadStart={onLoadStart}
          onLoad={onLoad}
          onEnd={onEnd}
          repeat={false}
        />
      ) : (
        pastStream && (
          <Video
            source={{uri: Object.values(sortedPastUrls[currentVideoIndex])[0]}}
            style={styles.video}
            resizeMode="cover"
            onBuffer={onBuffer}
            onLoadStart={onLoadStart}
            onLoad={onLoad}
            onEnd={onPastEnd}
            repeat={false}
          />
        )
      )}

      {loading && (
        <View style={styles.loaderOverlay}>
          <ActivityIndicator size={'large'} color={colors.whiteColor} />
        </View>
      )}
    </View>
  );
};

export default PastLiveStream;

const styles = StyleSheet.create({
  container: {
    width: '100%',
    position: 'relative',
    backgroundColor: 'black',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  loaderOverlay: {
    ...StyleSheet.absoluteFillObject, // Covers the entire view
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Slightly transparent black background
  },
});
