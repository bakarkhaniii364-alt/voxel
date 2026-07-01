/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { UI } from './components/UI';
import { World } from './components/World';

export default function App() {
  return (
    <div className="w-full h-screen overflow-hidden bg-black">
      <UI />
      <World />
    </div>
  );
}

