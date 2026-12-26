/**
 * The scanner on Android, where the library cannot read a barcode.
 *
 * vision-camera's object output is iOS only: its Android half throws "not
 * available on Android!" the moment one is asked for. The hook asked anyway, so
 * the whole scan screen went down — with the camera itself working perfectly.
 *
 * `Platform.OS` has to be Android before the readers load, because they choose
 * once, at module scope. Hence the requires rather than imports.
 */
import React from 'react';
import {act, fireEvent, render, screen} from '@testing-library/react-native';
import {Platform} from 'react-native';

jest.replaceProperty(Platform, 'OS', 'android');

const camera = require('react-native-vision-camera');
const Scan = require('../Scan').default;
const {hasBarcodeReader} = require('../../readers/useReaders');

describe('On Android, with a working camera', () => {
  const realObjectOutput = camera.useObjectOutput;

  beforeEach(() => {
    camera.__resetCamera();
    camera.__setCamera({
      device: {id: 'back-wide'},
      photoOutput: {kind: 'photo', capturePhoto: jest.fn()},
    });
    camera.useObjectOutput = () => {
      throw new Error('CameraObjectOutput is not available on Android!');
    };
  });

  afterAll(() => {
    camera.useObjectOutput = realObjectOutput;
    camera.__resetCamera();
  });

  it('knows it has no barcode reader, though it has a camera', () => {
    expect(hasBarcodeReader).toBe(false);
  });

  it('opens on the stand-in instead of crashing, and says why', async () => {
    await render(<Scan />);

    expect(screen.getByTestId('subject-barcode')).toBeTruthy();
    expect(screen.getByText(/No barcode reader on Android yet/)).toBeTruthy();
  });

  it('walks the stand-in to a product, since nothing real will report one', async () => {
    await render(<Scan />);

    await act(async () => {
      jest.advanceTimersByTime(1400);
    });
    await act(async () => {
      jest.advanceTimersByTime(1400);
    });

    expect(screen.getByText('Mature Cheddar')).toBeTruthy();
  });

  it('still points the real camera at a label, which it can read', async () => {
    await render(<Scan />);

    await fireEvent.press(screen.getByText('Label'));

    const latest = camera.__cameraProps[camera.__cameraProps.length - 1];
    expect(latest.outputs[0].kind).toBe('photo');
  });
});
