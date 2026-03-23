import {Button, Image, StyleSheet, Text, View} from 'react-native';
import React, {useRef} from 'react';
import WrapperContainer from '../../../components/WrapperContainer';
import HeaderComp from '../../../components/Header';
import {useNavigation} from '@react-navigation/native';
import {moderateScale, width} from '../../../styles/responsiveSize';
import Video from 'react-native-video';
import ViewShot from 'react-native-view-shot';
import colors from '../../../styles/colors';
import {ButtonComp} from '../../../components/ButtonComp';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';

const EditCover = ({route}) => {
  const {video} = route.params;
  const navigation = useNavigation();
  const bottomTabBarHeight = useBottomTabBarHeight();
  const videoRef = useRef(null);
  const viewShotRef = useRef(null);
  const [coverImage, setCoverImage] = React.useState(null);

  console.log('video', video);
  const captureCoverImage = () => {
    viewShotRef.current
      .capture()
      .then(uri => {
        console.log('Image saved to', uri);
        setCoverImage(uri);
      })
      .catch(error => {
        console.log('Error capturing image', error);
      });
  };
  return (
    <WrapperContainer style={{padding: moderateScale(12)}}>
      <HeaderComp
        title={'Edit Cover'}
        back
        onPress={() => navigation.goBack()}
        save
        // onPressSave={onPressSaveVal}
      />
      <View
        style={{
          marginTop: moderateScale(12),
          alignItems: 'center',
        }}>
        <Video
          ref={videoRef}
          source={{uri: video}}
          style={styles.video}
          onLoad={() => console.log('Video loaded')}
          paused={false}
        />
      </View>
      <View
        style={{
          // paddingHorizontal: moderateScale(38),
          flex: 1,
          justifyContent: 'flex-end',
          marginBottom: bottomTabBarHeight + moderateScale(24),
        }}>
        <ButtonComp title="Choose From gallery" height={moderateScale(47)} />
      </View>
    </WrapperContainer>
  );
};

export default EditCover;

const styles = StyleSheet.create({
  video: {
    width: width * 0.9,
    height: moderateScale(200),
    borderRadius: moderateScale(12),
    borderWidth: 1.5,
    borderColor: colors.themeColor,
    overflow: 'hidden',
  },
  coverImage: {
    width: 300,
    height: 200,
    backgroundColor: 'white',
  },
});
