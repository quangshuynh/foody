import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import RestaurantFormModal from './RestaurantFormModal';
import { toast } from 'react-toastify';
jest.mock('react-toastify', () => ({ toast: { error: jest.fn() } }));
jest.mock('./TagSelector', () => () => null);
test('add fields have persistent accessible labels', () => {
  render(<RestaurantFormModal onSubmit={jest.fn()} onClose={jest.fn()} listType="visited" />);
  expect(screen.getByRole('textbox', { name: 'Restaurant name' })).toHaveValue('');
  expect(screen.getByRole('textbox', { name: 'Street address' })).toHaveValue('');
});
test('edit failure announces once, retains inputs, and allows retry', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  const submit = jest.fn().mockRejectedValueOnce(new Error('Save failed')).mockResolvedValueOnce(undefined);
  const close = jest.fn();
  render(<RestaurantFormModal restaurantToEdit={{ name: 'Fixture cafe', address: '10 Example Street' }} onSubmit={submit} onClose={close} listType="visited" />);
  fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Save failed');
  expect(screen.getAllByRole('alert')).toHaveLength(1);
  expect(toast.error).not.toHaveBeenCalled();
  expect(close).not.toHaveBeenCalled();
  expect(screen.getByRole('textbox', { name: 'Restaurant name' })).toHaveValue('Fixture cafe');
  expect(screen.getByRole('textbox', { name: 'Street address' })).toHaveValue('10 Example Street');
  fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));
  await waitFor(() => expect(close).toHaveBeenCalledTimes(1));
  expect(screen.queryByRole('alert')).toBeNull();
  console.error.mockRestore();
});
