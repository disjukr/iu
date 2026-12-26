import { Prose, Checkbox } from 'iu';
export default function Example() {
  return (
    <Prose as="article">
      <h3>Publish a recording</h3>
      <p>
        Choose a format for the <a href="#/components/list">sound library</a>.
      </p>
      <table>
        <thead>
          <tr>
            <th scope="col">Format</th>
            <th scope="col">Use</th>
            <th scope="col">Size</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>WAV</td>
            <td>Archive</td>
            <td>24 MB</td>
          </tr>
          <tr>
            <td>MP3</td>
            <td>Preview</td>
            <td>3 MB</td>
          </tr>
        </tbody>
      </table>
      <h4>Before publishing</h4>
      <ol>
        <li>Check the title and the recording date.</li>
        <li>Credit everyone who took part.</li>
      </ol>
      <form>
        <Checkbox label="Include a transcript" defaultChecked />
      </form>
    </Prose>
  );
}
