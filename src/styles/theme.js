export const animate1 = {
  0: {scale: 0.5, translateY: 7},
  0.92: {translateY: -30},
  1: {scale: 1.2, translateY: -22},
};

export const animate2 = {
  0: {scale: 1.5, translateY: 10},
  1: {scale: 1, translateY: 7},
};

export const circle1 = {
  0: {scale: 0},
  0.3: {scale: 0.5},
  0.5: {scale: 0.9},
  1: {scale: 1},
};

export const circle2 = {
  0: {scale: 1},
  1: {scale: 0},
};

const appTheme = {animate1, animate2, circle1, circle2};
export default appTheme;
