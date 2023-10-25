import { deleteCommunicationPolicy, deleteItemConfiguration } from './another-module'; // Replace 'another-module' with the actual module path

import { deleteItem } from './your-module'; // Replace 'your-module' with the actual module path
import { mocked } from 'ts-jest/utils';

// Mock external dependencies
jest.mock('./another-module', () => ({
  deleteItemConfiguration: jest.fn(),
  deleteCommunicationPolicy: jest.fn()
}));


describe('deleteItem', () => {
  let mockMongoClient: any;
  let mockPostgresClient: any;

  beforeEach(() => {
    // Reset all mock functions before each test
    jest.clearAllMocks();

    // Mock database clients
    mockMongoClient = {
      item: {
        delete: jest.fn().mockResolvedValue({
          id: '1',
          // Add other properties as per your needs
        }),
      },
    };

    mockPostgresClient = {};
  });

  it('should delete an item and its associated configs', async () => {
    const deleteData = {
      item: {
        where: {
          id: '1',
        },
      },
    };

    const result = await deleteItem(deleteData, mockPostgresClient, mockMongoClient);

    expect(mockMongoClient.item.delete).toHaveBeenCalledWith(deleteData.item);
    expect(deleteItemConfiguration).toHaveBeenCalled();
    expect(deleteCommunicationPolicy).toHaveBeenCalled();
    expect(result.id).toBe('1');
  });
});