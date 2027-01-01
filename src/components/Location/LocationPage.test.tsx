import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import React from 'react';
import { LocationPage as Location } from './LocationPage';
import { renderWithIntl } from '@/test/intl';
import { axe } from 'jest-axe';
import api from '@/lib/api';
import { PENDING_SIGN_OUT_KEY, clearPendingSignOut } from '@/lib/pendingSignOut';
import { storageService } from '@/services/StorageService';

// Mock dependencies
vi.mock('@/lib/api');

vi.mock('@/services/StorageService', () => ({
  storageService: { uploadImage: vi.fn() },
}));

vi.mock('react-toastify', () => ({
  ToastContainer: () => <div data-testid="toast-container" />,
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('react-phone-number-input', () => ({
  formatPhoneNumber: vi.fn((phone) => phone),
}));

vi.mock('@/components/MapPicker/MapPickerComponent', () => ({
  MapPickerComponent: ({ onLocationSelect }: any) => (
    <div data-testid="map-picker">
      {/* type="button" keeps this control from submitting the form. The real
          MapPicker renders no button at all. */}
      <button
        type="button"
        onClick={() => onLocationSelect(-23.5505, -46.6333)}
        data-testid="select-location"
      >
        Select Location
      </button>
    </div>
  ),
}));

// The phone mock keeps the placeholder of the real PhoneInput, so the tests
// reach the field with the same selector as the production DOM.
vi.mock('@/components/InputTelephoneIntl/InputTelephoneIntlComponent', () => ({
  InputTelephoneIntlComponent: React.forwardRef(({ onChange, onBlur, value, name }: any, ref: any) => (
    <input
      ref={ref}
      data-testid="phone-input"
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
      name={name}
      placeholder="Enter phone number"
    />
  )),
}));

// The type is a radio group. getByDisplayValue finds the radio by its value.
async function selectType(user: ReturnType<typeof userEvent.setup>, value: string) {
  await user.click(screen.getByDisplayValue(value));
}

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, locale, children, ...rest }: any) => (
    <a href={locale ? `/${locale}${href}` : href} {...rest}>
      {children}
    </a>
  ),
}));

describe('Location Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    clearPendingSignOut();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Rendering', () => {
    it('should render the page with all form fields', async () => {
      vi.mocked(api.get).mockResolvedValue({ data: { name: 'Test User' } });

      renderWithIntl(<Location />, { locale: 'en' });

      expect(screen.getByRole('heading', { level: 1, name: 'Submit a location' })).toBeInTheDocument();
      expect(screen.getByLabelText('Location name')).toBeInTheDocument();
      expect(screen.getByRole('group', { name: 'Location type' })).toBeInTheDocument();
      expect(screen.getAllByRole('radio')).toHaveLength(4);
      expect(screen.getByLabelText('Full address')).toBeInTheDocument();
      expect(screen.getByLabelText('Location name')).toHaveAttribute('maxLength', '200');
      expect(screen.getByLabelText('Full address')).toHaveAttribute('maxLength', '500');
      expect(screen.getByPlaceholderText('Enter phone number')).toBeInTheDocument();
      expect(screen.getByTestId('map-picker')).toBeInTheDocument();
    });

    it('should render the side cards', () => {
      vi.mocked(api.get).mockResolvedValue({ data: { name: 'Test User' } });

      renderWithIntl(<Location />, { locale: 'en' });

      expect(screen.getByRole('region', { name: 'What happens next' })).toBeInTheDocument();
      expect(screen.getByRole('region', { name: 'Before you send' })).toBeInTheDocument();
    });

    it('should render the Portuguese text', () => {
      vi.mocked(api.get).mockResolvedValue({ data: { name: 'Test User' } });

      renderWithIntl(<Location />);

      expect(screen.getByRole('heading', { level: 1, name: 'Enviar um local' })).toBeInTheDocument();
      expect(screen.getByRole('radio', { name: 'Cozinha comunitária' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /enviar local/i })).toBeInTheDocument();
    });

    it('should render toast container', () => {
      vi.mocked(api.get).mockResolvedValue({ data: { name: 'Test User' } });

      renderWithIntl(<Location />, { locale: 'en' });

      expect(screen.getByTestId('toast-container')).toBeInTheDocument();
    });
  });

  describe('User data fetching', () => {
    it('should fetch user data on mount', async () => {
      const mockUserData = {
        name: 'John Doe',
        avatar_url: 'https://example.com/avatar.jpg',
      };

      vi.mocked(api.get).mockResolvedValue({ data: mockUserData });

      renderWithIntl(<Location />, { locale: 'en' });

      await waitFor(() => {
        expect(api.get).toHaveBeenCalledWith('/auth/me');
      });
    });

    it('does not ask for the user while a sign-out is pending', async () => {
      window.localStorage.setItem(PENDING_SIGN_OUT_KEY, '1');
      vi.mocked(api.get).mockResolvedValue({ data: { name: 'Test User' } });

      renderWithIntl(<Location />, { locale: 'en' });

      expect(await screen.findByLabelText('Location name')).toBeInTheDocument();
      expect(api.get).not.toHaveBeenCalledWith('/auth/me');
    });

    it('should handle user data fetch error gracefully', async () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      
      vi.mocked(api.get).mockRejectedValue(new Error('Unauthorized'));

      renderWithIntl(<Location />, { locale: 'en' });

      await waitFor(() => {
        expect(consoleErrorSpy).toHaveBeenCalled();
      });

      consoleErrorSpy.mockRestore();
    });
  });

  describe('Form validation', () => {
    it('should show validation error for empty name', async () => {
      vi.mocked(api.get).mockResolvedValue({ data: { name: 'Test User' } });

      renderWithIntl(<Location />, { locale: 'en' });

      const submitButton = screen.getByRole('button', { name: /submit location/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        const errorMessages = screen.queryAllByText('Required field');
        expect(errorMessages.length).toBeGreaterThan(0);
      });
    });

    it('should show validation error for invalid type', async () => {
      vi.mocked(api.get).mockResolvedValue({ data: { name: 'Test User' } });

      renderWithIntl(<Location />, { locale: 'en' });

      const submitButton = screen.getByRole('button', { name: /submit location/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Please select an establishment type')).toBeInTheDocument();
      });
    });

    it('shows the errors in Portuguese on the pt-BR page', async () => {
      vi.mocked(api.get).mockResolvedValue({ data: { name: 'Test User' } });

      renderWithIntl(<Location />);

      fireEvent.change(screen.getByLabelText('Nome do local'), { target: { value: 'n'.repeat(201) } });
      fireEvent.click(screen.getByRole('button', { name: /enviar local/i }));

      expect(await screen.findByText('Use até 200 caracteres')).toBeInTheDocument();
      expect(screen.getAllByText('Campo obrigatório').length).toBeGreaterThan(0);
      expect(screen.getByText('Escolha o tipo de local')).toBeInTheDocument();
      expect(screen.getByText('Marque o local no mapa')).toBeInTheDocument();
      expect(screen.queryByText('Required field')).not.toBeInTheDocument();
      expect(screen.queryByText('tooLong')).not.toBeInTheDocument();
      expect(screen.queryByText(/Location\.errors/)).not.toBeInTheDocument();
    });

    it('should accept valid establishment types', async () => {
      vi.mocked(api.get).mockResolvedValue({ data: { name: 'Test User' } });

      const user = userEvent.setup();
      renderWithIntl(<Location />, { locale: 'en' });

      const kitchen = screen.getByRole('radio', { name: 'Community kitchen' });
      await user.click(kitchen);

      expect(kitchen).toBeChecked();
      expect(kitchen).toHaveAttribute('value', 'community-kitchen');
    });
  });

  describe('Map integration', () => {
    it('asks for a point on the map and clears the message after the choice', async () => {
      vi.mocked(api.get).mockResolvedValue({ data: { name: 'Test User' } });

      renderWithIntl(<Location />, { locale: 'en' });

      fireEvent.click(screen.getByRole('button', { name: /submit location/i }));
      expect(await screen.findByText('Mark the location on the map')).toBeInTheDocument();

      fireEvent.click(screen.getByTestId('select-location'));

      await waitFor(() => {
        expect(screen.queryByText('Mark the location on the map')).not.toBeInTheDocument();
      });
      expect(screen.getAllByText('Required field').length).toBeGreaterThan(0);
    });

    it('should update coordinates when location is selected on map', async () => {
      vi.mocked(api.get).mockResolvedValue({ data: { name: 'Test User' } });

      renderWithIntl(<Location />, { locale: 'en' });

      const coordinateInputs = screen
        .getAllByRole('textbox')
        .filter((input) => input.hasAttribute('readonly')) as HTMLInputElement[];

      expect(coordinateInputs.length).toBeGreaterThanOrEqual(2);

      const initialCoordinateValues = coordinateInputs.map((input) => input.value);
      const selectLocationButton = screen.getByTestId('select-location');
      fireEvent.click(selectLocationButton);

      await waitFor(() => {
        const updatedCoordinateValues = coordinateInputs.map((input) => input.value);

        expect(updatedCoordinateValues).not.toEqual(initialCoordinateValues);
        expect(
          updatedCoordinateValues.some(
            (value, index) => value !== initialCoordinateValues[index] && value !== ''
          )
        ).toBe(true);
      });
    });

    it('should handle map selection before form submission', async () => {
      vi.mocked(api.get).mockResolvedValue({ data: { name: 'Test User' } });
      vi.mocked(api.post).mockResolvedValue({ status: 200 });

      const user = userEvent.setup();
      renderWithIntl(<Location />, { locale: 'en' });

      // Fill form
      await user.type(screen.getByLabelText('Location name'), 'Community Kitchen');
      await selectType(user, 'community-kitchen');
      
      await user.type(screen.getByLabelText('Full address'), '123 Main St');
      
      const phoneInput = screen.getByPlaceholderText('Enter phone number');
      await user.type(phoneInput, '+5511987654321');

      // Select location on map
      const selectLocationButton = screen.getByTestId('select-location');
      await user.click(selectLocationButton);

      // Submit form
      const submitButton = screen.getByRole('button', { name: /submit location/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(api.post).toHaveBeenCalled();
      });
    });
  });

  describe('Form submission', () => {
    it('should submit valid form data successfully', async () => {
      vi.mocked(api.get).mockResolvedValue({ data: { name: 'Test User' } });
      vi.mocked(api.post).mockResolvedValue({ status: 200 });

      const { toast } = await import('react-toastify');

      const user = userEvent.setup();
      renderWithIntl(<Location />, { locale: 'en' });

      // Fill all required fields
      await user.type(screen.getByLabelText('Location name'), 'Community Kitchen');
      await selectType(user, 'community-kitchen');
      
      await user.type(screen.getByLabelText('Full address'), '123 Main St, São Paulo');
      
      const phoneInput = screen.getByPlaceholderText('Enter phone number');
      await user.type(phoneInput, '+5511987654321');

      // Select location
      const selectLocationButton = screen.getByTestId('select-location');
      await user.click(selectLocationButton);

      // Submit
      const submitButton = screen.getByRole('button', { name: /submit location/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(api.post).toHaveBeenCalledWith('/pending-locations', {
          name: 'Community Kitchen',
          type: 'community-kitchen',
          address: '123 Main St, São Paulo',
          contact: '+5511987654321',
          coords: {
            latitude: -23.5505,
            longitude: -46.6333,
          },
        });
      });

      expect(toast.success).toHaveBeenCalledWith(
        'Location successfully shared! Thank you for helping 🤗'
      );
    });

    it('should show error toast on submission failure', async () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      
      vi.mocked(api.get).mockResolvedValue({ data: { name: 'Test User' } });
      vi.mocked(api.post).mockRejectedValue(new Error('Server error'));

      const { toast } = await import('react-toastify');

      const user = userEvent.setup();
      renderWithIntl(<Location />, { locale: 'en' });

      // Fill form
      await user.type(screen.getByLabelText('Location name'), 'Test Location');
      await selectType(user, 'shelter');
      
      await user.type(screen.getByLabelText('Full address'), '456 Oak Ave');
      
      const phoneInput = screen.getByPlaceholderText('Enter phone number');
      await user.type(phoneInput, '+5511999999999');

      // Select location
      const selectLocationButton = screen.getByTestId('select-location');
      await user.click(selectLocationButton);

      // Submit
      const submitButton = screen.getByRole('button', { name: /submit location/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith(
          'Unable to share location, please try again. 😓'
        );
      });

      consoleErrorSpy.mockRestore();
    });

    it('should format phone number before submission', async () => {
      vi.mocked(api.get).mockResolvedValue({ data: { name: 'Test User' } });
      vi.mocked(api.post).mockResolvedValue({ status: 200 });

      const { formatPhoneNumber } = await import('react-phone-number-input');

      const user = userEvent.setup();
      renderWithIntl(<Location />, { locale: 'en' });

      // Fill form
      await user.type(screen.getByLabelText('Location name'), 'Hospital');
      await selectType(user, 'hospital');
      
      await user.type(screen.getByLabelText('Full address'), '789 Medical Center');
      
      const phoneInput = screen.getByPlaceholderText('Enter phone number');
      await user.type(phoneInput, '+5511987654321');

      // Select location
      const selectLocationButton = screen.getByTestId('select-location');
      await user.click(selectLocationButton);

      // Submit
      const submitButton = screen.getByRole('button', { name: /submit location/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(formatPhoneNumber).toHaveBeenCalled();
      });
    });

    it('should disable the share button while the request runs', async () => {
      vi.mocked(api.get).mockResolvedValue({ data: { name: 'Test User' } });
      let finishRequest: (value: any) => void = () => {};
      vi.mocked(api.post).mockImplementation(
        () =>
          new Promise((resolve) => {
            finishRequest = resolve;
          })
      );

      const user = userEvent.setup();
      renderWithIntl(<Location />, { locale: 'en' });

      await user.type(screen.getByLabelText('Location name'), 'Hospital');
      await selectType(user, 'hospital');
      
      await user.type(screen.getByLabelText('Full address'), '789 Medical Center');
      
      const phoneInput = screen.getByPlaceholderText('Enter phone number');
      await user.type(phoneInput, '+5511987654321');

      await user.click(screen.getByTestId('select-location'));

      const submitButton = screen.getByRole('button', { name: /submit location/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(submitButton).toBeDisabled();
      });

      finishRequest({ status: 200 });

      await waitFor(() => {
        expect(submitButton).toBeEnabled();
      });
    });

    it('should log the error message without the request body', async () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      vi.mocked(api.get).mockResolvedValue({ data: { name: 'Test User' } });
      vi.mocked(api.post).mockRejectedValue(
        new Error('Request failed with status code 400')
      );

      const user = userEvent.setup();
      renderWithIntl(<Location />, { locale: 'en' });

      await user.type(screen.getByLabelText('Location name'), 'Hospital');
      await selectType(user, 'hospital');
      
      await user.type(screen.getByLabelText('Full address'), '789 Medical Center');
      
      const phoneInput = screen.getByPlaceholderText('Enter phone number');
      await user.type(phoneInput, '+5511987654321');

      await user.click(screen.getByTestId('select-location'));
      await user.click(screen.getByRole('button', { name: /submit location/i }));

      await waitFor(() => {
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          'Unable to post new location /postLocation',
          'Request failed with status code 400'
        );
      });

      const logged = consoleErrorSpy.mock.calls.find(
        (call) => call[0] === 'Unable to post new location /postLocation'
      );
      expect(logged?.[1]).toBeTypeOf('string');

      consoleErrorSpy.mockRestore();
    });

    it('should show the success message when the API answers 201', async () => {
      vi.mocked(api.get).mockResolvedValue({ data: { name: 'Test User' } });
      vi.mocked(api.post).mockResolvedValue({ status: 201 });
      const { toast } = await import('react-toastify');

      const user = userEvent.setup();
      renderWithIntl(<Location />, { locale: 'en' });

      await user.type(screen.getByLabelText('Location name'), 'Hospital');
      await selectType(user, 'hospital');
      
      await user.type(screen.getByLabelText('Full address'), '789 Medical Center');
      
      const phoneInput = screen.getByPlaceholderText('Enter phone number');
      await user.type(phoneInput, '+5511987654321');

      await user.click(screen.getByTestId('select-location'));
      await user.click(screen.getByRole('button', { name: /submit location/i }));

      await waitFor(() => {
        expect(toast.success).toHaveBeenCalledWith(
          'Location successfully shared! Thank you for helping 🤗'
        );
      });
    });

    it('should clear the form after a successful submission', async () => {
      vi.mocked(api.get).mockResolvedValue({ data: { name: 'Test User' } });
      vi.mocked(api.post).mockResolvedValue({ status: 200 });
      vi.mocked(storageService.uploadImage).mockResolvedValue(
        'https://bucket.s3.sa-east-1.amazonaws.com/locations/a.webp'
      );

      const user = userEvent.setup();
      const { container } = renderWithIntl(<Location />, { locale: 'en' });

      const file = new File(['image'], 'photo.webp', { type: 'image/webp' });
      const imageInput = container.querySelector(
        '#image-upload'
      ) as HTMLInputElement;
      fireEvent.change(imageInput, { target: { files: [file] } });

      await user.type(screen.getByLabelText('Location name'), 'Hospital');
      await selectType(user, 'hospital');
      
      await user.type(screen.getByLabelText('Full address'), '789 Medical Center');
      
      const phoneInput = screen.getByPlaceholderText('Enter phone number');
      await user.type(phoneInput, '+5511987654321');

      await user.click(screen.getByTestId('select-location'));
      await user.click(screen.getByRole('button', { name: /submit location/i }));

      await waitFor(() => {
        expect(api.post).toHaveBeenCalledTimes(1);
      });

      await waitFor(() => {
        expect(
          screen.getByLabelText('Location name')
        ).toHaveValue('');
      });
      expect(
        screen.getByLabelText('Full address')
      ).toHaveValue('');
      expect(phoneInput).toHaveValue('');

      // A second click stops at the empty form, so it sends no request.
      await user.click(screen.getByRole('button', { name: /submit location/i }));

      expect(api.post).toHaveBeenCalledTimes(1);
      expect(storageService.uploadImage).toHaveBeenCalledTimes(1);
    });
  });

  describe('Establishment type conversion', () => {
    it('should submit the selected type value correctly', async () => {
      vi.mocked(api.get).mockResolvedValue({ data: { name: 'Test User' } });
      vi.mocked(api.post).mockResolvedValue({ status: 200 });

      const user = userEvent.setup();
      renderWithIntl(<Location />, { locale: 'en' });

      const types = [
        'community-kitchen',
        'solidarity-kitchen',
        'shelter',
        'hospital',
      ];

      for (const type of types) {
        vi.clearAllMocks();
        
        await user.type(screen.getByLabelText('Location name'), 'Test');
        await selectType(user, type);
        
        await user.type(screen.getByLabelText('Full address'), 'Address');
        
        const phoneInput = screen.getByPlaceholderText('Enter phone number');
        await user.clear(phoneInput);
        await user.type(phoneInput, '+5511999999999');

        const selectLocationButton = screen.getByTestId('select-location');
        await user.click(selectLocationButton);

        const submitButton = screen.getByRole('button', { name: /submit location/i });
        await user.click(submitButton);

        await waitFor(() => {
          expect(api.post).toHaveBeenCalledWith(
            '/pending-locations',
            expect.objectContaining({ type })
          );
        });

        // Reset form for next iteration
        const nameInput = screen.getByLabelText('Location name');
        await user.clear(nameInput);
        
        const addressInput = screen.getByLabelText('Full address');
        await user.clear(addressInput);
      }
    });
  });

  describe('Image format', () => {
    it('accepts a WEBP image and shows the preview', async () => {
      vi.mocked(api.get).mockResolvedValue({ data: { name: 'Test User' } });
      const { toast } = await import('react-toastify');
      const { container } = renderWithIntl(<Location />, { locale: 'en' });

      const file = new File(['image'], 'photo.webp', { type: 'image/webp' });
      const input = container.querySelector(
        '#image-upload'
      ) as HTMLInputElement;

      fireEvent.change(input, { target: { files: [file] } });

      await waitFor(() => {
        expect(screen.getByAltText('Preview of the location photo')).toBeInTheDocument();
      });
      expect(toast.error).not.toHaveBeenCalled();
    });

    it('rejects a GIF with a clear message', async () => {
      vi.mocked(api.get).mockResolvedValue({ data: { name: 'Test User' } });
      const { toast } = await import('react-toastify');
      const { container } = renderWithIntl(<Location />, { locale: 'en' });

      const file = new File(['image'], 'photo.gif', { type: 'image/gif' });
      const input = container.querySelector(
        '#image-upload'
      ) as HTMLInputElement;

      fireEvent.change(input, { target: { files: [file] } });

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith(
          'Please upload a valid PNG, JPG or WEBP image.'
        );
      });
    });
  });

  describe('Image upload on submit', () => {
    const webpFile = new File(['image'], 'photo.webp', { type: 'image/webp' });
    const imageUrl =
      'https://bucket.s3.sa-east-1.amazonaws.com/locations/a.webp';

    async function fillFormWithImage() {
      vi.mocked(api.get).mockResolvedValue({ data: { name: 'Test User' } });

      const user = userEvent.setup();
      const { container } = renderWithIntl(<Location />, { locale: 'en' });

      const input = container.querySelector(
        '#image-upload'
      ) as HTMLInputElement;
      fireEvent.change(input, { target: { files: [webpFile] } });

      await user.type(
        screen.getByLabelText('Location name'),
        'Community Kitchen'
      );
      await selectType(user, 'community-kitchen');
      await user.type(
        screen.getByLabelText('Full address'),
        '123 Main St'
      );
      await user.type(screen.getByPlaceholderText('Enter phone number'), '+5511987654321');
      await user.click(screen.getByTestId('select-location'));

      return { user };
    }

    const shareButton = () => screen.getByRole('button', { name: /submit location/i });

    it('uploads the image and sends its URL to the API', async () => {
      vi.mocked(api.post).mockResolvedValue({ status: 200 });
      vi.mocked(storageService.uploadImage).mockResolvedValue(imageUrl);

      const { user } = await fillFormWithImage();
      await user.click(shareButton());

      await waitFor(() => {
        expect(storageService.uploadImage).toHaveBeenCalledWith(webpFile);
      });
      await waitFor(() => {
        expect(api.post).toHaveBeenCalledWith(
          '/pending-locations',
          expect.objectContaining({ image_url: imageUrl })
        );
      });
    });

    it('shows the upload message and stops when the upload fails', async () => {
      const { toast } = await import('react-toastify');
      vi.mocked(storageService.uploadImage).mockRejectedValue(
        new Error('timeout exceeded')
      );

      const { user } = await fillFormWithImage();
      await user.click(shareButton());

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith(
          'Unable to upload the image, please try again. 😓'
        );
      });
      expect(api.post).not.toHaveBeenCalledWith(
        '/pending-locations',
        expect.anything()
      );
    });

    it('reuses the uploaded URL when the user submits again', async () => {
      vi.mocked(storageService.uploadImage).mockResolvedValue(imageUrl);
      vi.mocked(api.post)
        .mockResolvedValueOnce({ status: 500 })
        .mockResolvedValueOnce({ status: 200 });

      const { user } = await fillFormWithImage();
      await user.click(shareButton());

      await waitFor(() => {
        expect(api.post).toHaveBeenCalledTimes(1);
      });

      await waitFor(() => {
        expect(shareButton()).toBeEnabled();
      });
      await user.click(shareButton());

      await waitFor(() => {
        expect(api.post).toHaveBeenCalledTimes(2);
      });
      expect(storageService.uploadImage).toHaveBeenCalledTimes(1);
      expect(api.post).toHaveBeenLastCalledWith(
        '/pending-locations',
        expect.objectContaining({ image_url: imageUrl })
      );
    });
  });

  describe('Accessibility', () => {
    it('has no axe violations', async () => {
      vi.mocked(api.get).mockResolvedValue({ data: { name: 'Test User' } });

      const { container } = renderWithIntl(<Location />);

      expect((await axe(container)).violations).toEqual([]);
    });

    it('should have proper ARIA labels and semantic HTML', () => {
      vi.mocked(api.get).mockResolvedValue({ data: { name: 'Test User' } });

      renderWithIntl(<Location />, { locale: 'en' });

      // Check that labels exist
      expect(screen.getByLabelText('Location name')).toBeInTheDocument();
      expect(screen.getByRole('group', { name: 'Location type' })).toBeInTheDocument();
      expect(screen.getByLabelText('Full address')).toBeInTheDocument();
      expect(screen.getByText('Phone or contact')).toBeInTheDocument();
      expect(screen.getByLabelText('Lat')).toHaveAttribute('readonly');
      expect(screen.getByLabelText('Lng')).toHaveAttribute('readonly');
    });

    it('should have proper heading hierarchy', () => {
      vi.mocked(api.get).mockResolvedValue({ data: { name: 'Test User' } });

      renderWithIntl(<Location />, { locale: 'en' });

      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
      expect(
        screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent),
      ).toEqual([
        'Location details',
        'Address',
        'Contact',
        'Location on the map',
        'Photo of the location',
        'What happens next',
        'Before you send',
      ]);
    });
  });
});
