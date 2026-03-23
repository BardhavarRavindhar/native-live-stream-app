import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import {moderateScale, textScale} from '../../../../../styles/responsiveSize';
import colors from '../../../../../styles/colors';
import socketManager from '../../services/SocketManager';

export const Emoticons = [
  {
    type: 'heart',
    icon: '❤️',
  },
  {
    type: 'up',
    icon: '👍',
  },
  {
    type: 'smile',
    icon: '😀',
  },
  {
    type: 'laugh',
    icon: '😂',
  },
  {
    type: 'loved',
    icon: '😍',
  },
  {
    type: 'angry',
    icon: '😡',
  },
];
const PortalView = ({userList}) => {
  const [emojies, setEmojies] = useState(null);
  const userData = userList.find(
    user => user.userSocketId === socketManager.socket.id,
  );

  const onPressEmoji = val => {
    setEmojies(val.type);
    // socketManager.onSendEmoji(val.type, userData?.mainRoom);
  };
  useEffect(() => {
    if (emojies) {
      socketManager.onSendEmoji(emojies, userData?.mainRoom);
      setEmojies(null);
    }
  }, [emojies, userData?.mainRoom]);

  return (
    <View>
      <View style={styles.container}>
        <View style={[styles.reaction]}>
          {Emoticons.map((e, i) => {
            return (
              <TouchableOpacity key={i} onPress={() => onPressEmoji(e)}>
                <Text style={styles.textStyle}>{e?.icon}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
};

export default PortalView;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  messageStyle: {
    position: 'absolute',
  },
  textStyle: {
    fontSize: textScale(18),
    color: colors.blackColor,
  },
  reaction: {
    // position: 'absolute',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    padding: 12,
    borderRadius: 50,
    flexDirection: 'row',
    alignSelf: 'center',
    gap: 14,
  },
});
