import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Bone } from 'three';
import BoneHierarchy from './BoneHierarchy';
import { usePuppetStore } from '../store/puppetStore';

describe('BoneHierarchy', () => {
  beforeEach(() => {
    usePuppetStore.getState().clearSkeleton();
  });

  it('renders bone names and allows selection', async () => {
    const hip = new Bone();
    hip.name = 'hip';
    const knee = new Bone();
    knee.name = 'knee';
    hip.add(knee);
    usePuppetStore.getState().registerSkeleton([hip]);

    render(<BoneHierarchy />);

    expect(screen.getByText(/Bone Hierarchy/i)).toBeInTheDocument();
    const hipButton = screen.getByText('hip');
    fireEvent.click(hipButton);
    const kneeButton = await screen.findByText('knee');
    fireEvent.click(kneeButton);
    expect(usePuppetStore.getState().selectedBone).toBe(knee.uuid);
  });
});
