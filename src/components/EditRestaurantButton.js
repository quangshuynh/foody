import React from 'react';
import { FaEdit } from 'react-icons/fa';
import styled from 'styled-components';

const Button = styled.button`
  display: flex;
  background: none;
  border: none;
  padding: 0;
  font-size: inherit;
`;

function EditRestaurantButton({ name, onClick }) {
  return (
    <Button type="button" title="Edit" aria-label={`Edit ${name}`} onClick={onClick}>
      <FaEdit aria-hidden="true" />
    </Button>
  );
}

export default EditRestaurantButton;
