import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import AntiCheat from './AntiCheat';

describe('AntiCheat Component', () => {
    it('detects visibility change events', () => {
        const onTabSwitch = vi.fn();
        const addEventListenerSpy = vi.spyOn(document, 'addEventListener');
        render(<AntiCheat onTabSwitch={onTabSwitch} />);

        expect(addEventListenerSpy).toHaveBeenCalledWith('visibilitychange', expect.any(Function));
    });

    it('prevents default behavior for contextmenu', () => {
        const preventDefault = vi.fn();
        render(<AntiCheat onTabSwitch={() => { }} />);

        const event = new MouseEvent('contextmenu', { cancelable: true });
        event.preventDefault = preventDefault;

        document.dispatchEvent(event);
        // AntiCheat should prevent right click
        expect(preventDefault).toHaveBeenCalled();
    });
});
