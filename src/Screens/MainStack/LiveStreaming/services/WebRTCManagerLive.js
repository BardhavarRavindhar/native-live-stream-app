import {
  mediaDevices,
  RTCIceCandidate,
  RTCPeerConnection,
  RTCSessionDescription,
} from 'react-native-webrtc';
import socketManager from './SocketManager';
// import {fetchIceServers} from './WebRTCManager';

const configuration = {
  iceServers: [
    {
      urls: 'stun:stun.relay.metered.ca:80',
    },
    {
      urls: 'turn:global.relay.metered.ca:80',
      username: 'e84ad577c9836ae72e23dc2b',
      credential: 'B1K3fxw/DsSUgLj+',
    },
    {
      urls: 'turn:global.relay.metered.ca:80?transport=tcp',
      username: 'e84ad577c9836ae72e23dc2b',
      credential: 'B1K3fxw/DsSUgLj+',
    },
    {
      urls: 'turn:global.relay.metered.ca:443',
      username: 'e84ad577c9836ae72e23dc2b',
      credential: 'B1K3fxw/DsSUgLj+',
    },
    {
      urls: 'turns:global.relay.metered.ca:443?transport=tcp',
      username: 'e84ad577c9836ae72e23dc2b',
      credential: 'B1K3fxw/DsSUgLj+',
    },
  ],
};

const mediaConstraints = {
  video: {
    facingMode: {exact: 'environment'},
  },
  audio: true,
};

class WebRTCManagerLive {
  constructor(socketManager) {
    this.socketManager = socketManager;
    this.peerConnections = {};
    this.localStream = null;
  }

  async startLocalStream() {
    try {
      this.localStream = await mediaDevices.getUserMedia(mediaConstraints);
      return this.localStream;
    } catch (error) {
      console.error('Error getting local stream:', error);
    }
  }

  // async createPeerConnectionCreator(myStream, userId) {
  //   const pc = new RTCPeerConnection(configuration);

  //   if (myStream && myStream.getTracks().length > 0) {
  //     myStream.getTracks().forEach(track => {
  //       pc.addTrack(track, myStream);
  //     });
  //   } else {
  //     console.log('No valid tracks in the local stream.');
  //   }

  //   pc.onicecandidate = event => {
  //     if (event.candidate) {
  //       socketManager.sendIceCandidate(userId, event.candidate);
  //     }
  //   };

  //   pc.oniceconnectionstatechange = () => {
  //     console.log('ICE Connection State sender:', pc.iceConnectionState);
  //   };

  //   const offer = await pc.createOffer();
  //   await pc.setLocalDescription(offer);
  //   socketManager.sendOffer(userId, offer);
  //   this.peerConnections[userId] = pc;
  // }

  async createPeerConnectionJoinner(
    creatorId,
    offer,
    setRemoteStream,
    mainRoom,
  ) {
    // const result = await fetchIceServers();

    // const configuration = {
    //   iceServers: [
    //     {
    //       urls: result,
    //     },
    //   ],
    // };

    const pc = new RTCPeerConnection(configuration);

    pc.onicecandidate = event => {
      if (event.candidate) {
        socketManager.sendIceCandidate(
          creatorId,
          event.candidate,
          mainRoom,
          'partType',
        );
      }
    };

    pc.oniceconnectionstatechange = () => {
      console.log('ICE Connection State Reciver:', pc.iceConnectionState);
    };

    pc.ontrack = event => {
      if (event.streams && event.streams[0]) {
        setRemoteStream(event.streams[0]);
      }
    };

    try {
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      socketManager.sendAnswer(creatorId, answer, mainRoom);
      this.peerConnections[creatorId] = pc;
    } catch (error) {
      console.error('Error setting remote description:', error);
    }
  }

  async toggleAudio(isAudio, stream) {
    if (stream) {
      const audioTracks = stream?.getAudioTracks();
      audioTracks.forEach(track => (track.enabled = isAudio));
    }
  }

  async handleSingalingData(data) {
    const {type, userId, answer, candidate} = data;

    switch (type) {
      case 'answer':
        if (this.peerConnections[userId]) {
          const pc = this.peerConnections[userId];
          if (pc) {
            await pc.setRemoteDescription(new RTCSessionDescription(answer));
          }
        }
        break;

      case 'icecandidate':
        const iceCandidate = new RTCIceCandidate(candidate);
        if (this.peerConnections[userId]) {
          const pc = this.peerConnections[userId];
          pc.addIceCandidate(iceCandidate);
        }
        break;

      default:
        break;
    }
  }

  async switchCamera(stream) {
    if (stream) {
      const videoTracks = stream?.getVideoTracks();
      videoTracks.forEach(track => {
        track._switchCamera();
      });
    }
  }

  // cleanUp() {
  //   Object.values(this.peerConnections).forEach(pc => pc.close());
  // }

  async userDisconnectOnPressBack(browserId) {
    console.log('browserId', browserId);

    if (browserId && this.peerConnections[browserId]) {
      this.peerConnections[browserId].close();
      delete this.peerConnections[browserId];
    } else {
      console.log('NOT FOUND !!');
    }
  }

  cleanUp(stream) {
    if (stream) {
      stream.getTracks().forEach(track => {
        track.stop();
      });
      stream = null;
    }
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => {
        track.stop();
      });
      this.localStream = null;
    }
    this.closeAllConnections();
  }

  closeAllConnections() {
    Object.keys(this.peerConnections).forEach(id => {
      if (this.peerConnections[id]) {
        this.peerConnections[id].getSenders().forEach(sender => {
          if (sender.track) {
            sender.track.stop();
          }
        });
        this.peerConnections[id].ontrack = null;
        this.peerConnections[id].onicecandidate = null;
        this.peerConnections[id].oniceconnectionstatechange = null;
        this.peerConnections[id].onremovetrack = null;
        this.peerConnections[id].onsignalingstatechange = null;
        this.peerConnections[id].close();
        delete this.peerConnections[id];
      }
    });
    this.peerConnections = {};
  }
}

const webRTCManagerLive = new WebRTCManagerLive(socketManager);

export default webRTCManagerLive;
