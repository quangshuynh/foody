import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EditRestaurantButton from './EditRestaurantButton';
import RestaurantFormModal from './RestaurantFormModal';

const restaurant = { name: 'Garden', address: '1 Main Street' };

test.each([
  ['Add Visited Restaurant', 'visited', null],
  ['Edit Visited Restaurant', 'visited', restaurant],
  ['Add To Visit Restaurant', 'toVisit', null],
  ['Edit To Visit Restaurant', 'toVisit', restaurant],
])('%s keeps focus inside and returns it on close', (title, listType, restaurantToEdit) => {
  const onClose = jest.fn();
  const trigger = restaurantToEdit
    ? <EditRestaurantButton name={restaurant.name} />
    : <button>Add</button>;
  const { rerender } = render(trigger);
  const opener = screen.getByRole('button', { name: restaurantToEdit ? 'Edit Garden' : 'Add' });
  userEvent.tab();
  expect(opener).toHaveFocus();
  rerender(
    <>
      {trigger}
      <RestaurantFormModal listType={listType} restaurantToEdit={restaurantToEdit} onClose={onClose} />
    </>
  );

  const dialog = screen.getByRole('dialog', { name: title });
  expect(dialog).toHaveAttribute('aria-modal', 'true');
  expect(screen.getByPlaceholderText(/Restaurant Name/)).toHaveFocus();

  userEvent.tab({ shift: true });
  expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
  userEvent.tab({ shift: true });
  expect(screen.getByRole('button', { name: /Add Restaurant|Save Changes/ })).toHaveFocus();
  userEvent.tab();
  expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();

  const cuisine = screen.getByRole('button', { name: 'Cuisine' });
  userEvent.click(cuisine);
  expect(cuisine).toHaveAttribute('aria-expanded', 'true');
  userEvent.tab();
  const tag = screen.getByRole('button', { name: 'American' });
  expect(tag).toHaveFocus();
  userEvent.keyboard(' ');
  expect(tag).toHaveAttribute('aria-pressed', 'true');
  userEvent.keyboard('{Escape}');
  expect(onClose).toHaveBeenCalledTimes(1);

  rerender(trigger);
  expect(opener).toHaveFocus();
  userEvent.keyboard('{Escape}');
  expect(onClose).toHaveBeenCalledTimes(1);
});

test('keeps focus in the dialog while saving disables the submit button', async () => {
  const onClose = jest.fn();
  let finishSave;
  const save = new Promise(resolve => { finishSave = resolve; });
  render(
    <RestaurantFormModal
      listType="visited"
      restaurantToEdit={restaurant}
      onSubmit={() => save}
      onClose={onClose}
    />
  );

  userEvent.click(screen.getByRole('button', { name: 'Save Changes' }));
  expect(screen.getByRole('button', { name: 'Saving...' })).toBeDisabled();
  expect(screen.getByPlaceholderText(/Restaurant Name/)).toHaveFocus();
  userEvent.keyboard('{Escape}');
  expect(onClose).not.toHaveBeenCalled();

  await act(async () => { finishSave(); });
  expect(onClose).toHaveBeenCalledTimes(1);
});
