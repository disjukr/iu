import { Table } from 'iu';
export default function Example() {
  return (
    <Table caption="Order summary">
      <thead>
        <tr>
          <th scope="col">Item</th>
          <th scope="col" data-numeric>
            Qty
          </th>
          <th scope="col" data-numeric>
            USD
          </th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Stereo field recorder</th>
          <td data-numeric>1</td>
          <td data-numeric>129.00</td>
        </tr>
        <tr>
          <th scope="row">64 GB memory card</th>
          <td data-numeric>2</td>
          <td data-numeric>24.00</td>
        </tr>
        <tr>
          <th scope="row">Shipping</th>
          <td data-numeric aria-label="Not applicable">
            —
          </td>
          <td data-numeric>0.00</td>
        </tr>
        <tr>
          <th scope="row">Store credit</th>
          <td data-numeric aria-label="Not applicable">
            —
          </td>
          <td data-numeric>
            <bdi>−15.00</bdi>
          </td>
        </tr>
      </tbody>
      <tfoot>
        <tr>
          <th colspan="2" scope="row">
            Total
          </th>
          <td data-numeric>138.00</td>
        </tr>
      </tfoot>
    </Table>
  );
}
