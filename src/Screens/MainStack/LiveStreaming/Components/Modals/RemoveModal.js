import {Modal, StyleSheet, Text, View} from 'react-native';
import React from 'react';

const RemoveModal = ({isVisible, userLeft, userRemoved, removeByUser}) => {
  const isRemoved =
    removeByUser !== '' && userRemoved !== '' && userLeft === '';

  return (
    <Modal visible={isVisible} transparent>
      <View style={styles.container}>
        <View
          style={{
            paddingHorizontal: 16,
            paddingVertical: 8,
            borderRadius: 16,
            backgroundColor: 'white',
          }}>
          {isRemoved ? (
            <Text
              style={
                styles.title
              }>{`${userRemoved} removed by ${removeByUser}`}</Text>
          ) : (
            <Text style={styles.title}>{`${userLeft} left the room`}</Text>
          )}
        </View>
      </View>
    </Modal>
  );
};

export default RemoveModal;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    color: '#000',
    textAlign: 'center',
  },
});
