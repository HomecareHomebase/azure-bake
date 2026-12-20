import {expect} from 'chai'
import 'mocha'

import * as fs from 'fs'
import * as os from 'os'
import * as path from 'path'
import {BakePackage, IBakeEnvironment} from '../dist/bake-loader'

describe('package-loader', () => {

    beforeEach(()=> {
  
    })
  
    it('#load', () => {  

        process.env.BAKE_AUTH_SERVICE_ID = "id"
        process.env.BAKE_AUTH_SERVICE_KEY = "secret"

        var pkg = new BakePackage("./test/bake.yaml")
        expect(pkg).not.null
        expect(pkg.Environment).not.null
        expect(pkg.Environment.toolVersion).not.empty
        expect(pkg.Config.name).eq('test-package')
        expect(pkg.Config.shortName).eq('tstpkg')
        expect(pkg.Config.version).eq('1.0.0')

        expect(pkg.Environment.authentication).null
        expect(process.env.BAKE_AUTH_SERVICE_KEY).eq('')
    });

    it('#authenticate', ()=>{

        process.env.BAKE_AUTH_SERVICE_ID = "id"
        process.env.BAKE_AUTH_SERVICE_KEY = "secret"
        var pkg = new BakePackage("./test/bake.yaml")

        var status = pkg.Authenticate( (auth)=>
        {
            return (auth.serviceId == 'id' && auth.secretKey == 'secret')
        });
        expect(status).true

    });

    it('#fails when the variables file cannot be parsed', ()=>{

        // An apostrophe inside a single-quoted value ends it early, as a commit message once did
        const file = path.join(os.tmpdir(), 'bake-unparseable.vars')
        fs.writeFileSync(file, "BUILD_SOURCEVERSIONMESSAGE: 'Show the agency's terms'\n")
        process.env.BAKE_VARIABLES = file
        try {
            expect(() => new BakePackage("./test/bake.yaml")).to.throw('Failed to load global environment variables')
        }
        finally {
            delete process.env.BAKE_VARIABLES
            fs.unlinkSync(file)
        }

    });
  });