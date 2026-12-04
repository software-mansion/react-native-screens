const fs = require('fs');
const path = require('path');

const FACTORY_IMPORT =
  'import com.swmansion.rnscreens.fragment.restoration.RNScreensFragmentFactory';

// Android installation step from the README. Without the factory, restoring
// the activity from saved state crashes: the FragmentManager cannot recreate
// screens' fragments, as they have no no-arg constructor.
const ON_CREATE_OVERRIDE = `
  override fun onCreate(savedInstanceState: Bundle?) {
    supportFragmentManager.fragmentFactory = RNScreensFragmentFactory()
    super.onCreate(savedInstanceState)
  }
`;

function insert(source, anchor, replacement, file) {
  if (!anchor.test(source)) {
    throw new Error(`Cannot find ${anchor} in ${file}.`);
  }
  return source.replace(anchor, replacement);
}

function patchMainActivity(config, { runTask }) {
  const { paths, appName } = config;

  runTask(
    'Registering RNScreensFragmentFactory in MainActivity',
    paths.log,
    () => {
      const mainActivity = path.join(
        paths.app,
        'android/app/src/main/java/com',
        appName.toLowerCase(),
        'MainActivity.kt',
      );

      let source = fs.readFileSync(mainActivity, 'utf8');
      source = insert(
        source,
        /^import /m,
        `import android.os.Bundle\n${FACTORY_IMPORT}\nimport `,
        mainActivity,
      );
      source = insert(
        source,
        /^class MainActivity\b.*\{\n/m,
        `$&${ON_CREATE_OVERRIDE}`,
        mainActivity,
      );
      fs.writeFileSync(mainActivity, source);
    },
  );
}

module.exports = patchMainActivity;
